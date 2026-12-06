// Server-only data layer for the Figma admin CMS (/pv-panel-bc4b658d).
// Store data that has a database table (products, categories, orders, site settings, roles) is read and
// written there. Everything the schema has no table for (account stock, deliveries, coupons, refunds,
// pages, FAQs, support tickets, ...) lives as JSON documents in the private "admin-cms" Storage bucket,
// which only the service role can read. Never import this file from browser code.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { roleFor } from "./admin-roles";

type Admin = SupabaseClient<Database>;
export const CMS_BUCKET = "admin-cms";
export const MEDIA_BUCKET = "cms-media";

export type Rec = { id: string; cells: string[]; data?: Record<string, string>; created_at?: string };
export type StockItem = {
  id: string;
  product: string;
  plan: string;
  email: string;
  credential: string;
  note: string;
  supplier: string;
  cost: string;
  state: "Available" | "Assigned" | "Retired";
  orderId?: string | undefined;
  added: string;
};
export type Delivery = {
  current: string;
  history: { details: string; at: string; stockId?: string | undefined; reason?: string | undefined; by: string }[];
  stockId?: string | undefined;
  note?: string | undefined;
  deliveredAt: string;
};
export type Activity = { id: string; time: string; actor: string; action: string; target: string; result: string };
export type UiDoc = {
  settings: Record<string, boolean>;
  sections: string[];
  fields: Record<string, Record<string, string>>;
  publishedAt?: string;
};

// Entities with no table of their own. Rows keep the CMS table shape: cells follow the screen's headers.
export const DOC_ENTITIES = [
  "plans",
  "refunds",
  "coupons",
  "pages",
  "faqs",
  "policies",
  "tickets",
  "requests",
  "rules",
  "navigation",
  "team",
  "notifications",
  "media",
] as const;
export type DocEntity = (typeof DOC_ENTITIES)[number];

export const HEADERS: Record<string, string[]> = {
  products: ["Product", "Category", "Stock", "Storefront price", "Status", "Manage"],
  plans: ["Plan", "Duration", "Price / Cost", "Stock pool", "Status", "Manage"],
  categories: ["Category", "Examples", "Products", "Sort order", "Visibility", "Manage"],
  stock: ["Account record", "Product", "Plan", "Added", "State", "Manage"],
  orders: ["Order / Payment", "Customer", "Product", "Total", "Fulfilment", "Manage"],
  customers: ["Customer", "Email", "Orders", "Total spent", "Status", "Manage"],
  payments: ["Transaction", "Order / Customer", "Method", "Amount", "Status", "Manage"],
  refunds: ["Request", "Order / Customer", "Product", "Requested", "Status", "Manage"],
  coupons: ["Code", "Discount", "Eligibility", "Usage", "Status", "Manage"],
  pages: ["Page", "URL", "Template", "Updated", "Status", "Manage"],
  faqs: ["Question", "Category", "Shown on", "Order", "Status", "Manage"],
  policies: ["Policy", "URL", "Reviewed by", "Last reviewed", "Status", "Manage"],
  tickets: ["Ticket / Subject", "Customer", "Order", "Updated", "Status", "Manage"],
  requests: ["Request / Product", "Customer email", "Preferred plan", "Received", "Status", "Manage"],
  reports: ["Product", "Delivered orders", "Gross sales", "Period", "Stock state", "Manage"],
  rules: ["Trigger", "Condition", "Action", "Timing / follow-up", "Rule", "Manage"],
  team: ["Member", "Email", "Role", "Last active", "Status", "Manage"],
  activity: ["Time", "Actor", "Action", "Target", "Result", "Manage"],
  navigation: ["Label", "URL", "Placement", "Order", "Status", "Manage"],
  notifications: ["Template", "Trigger", "Audience", "Delivery", "Status", "Manage"],
  media: ["Asset", "File", "Folder", "Uploaded", "Status", "Manage"],
};

const today = () =>
  new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });
const stamp = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
export const taka = (n: number) => "৳ " + new Intl.NumberFormat("en-BD").format(Math.round(n * 100) / 100);
export const orderRef = (id: string) => "#" + id.slice(0, 8).toUpperCase();
export const shortId = (prefix: string) => prefix + "-" + crypto.randomUUID().slice(0, 6).toUpperCase();

export async function adminClient(): Promise<Admin> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as Admin;
}

let bucketsReady: Promise<void> | null = null;
export function ensureBuckets(sb: Admin) {
  bucketsReady ??= (async () => {
    const { data, error } = await sb.storage.listBuckets();
    if (error) throw new Error("Storage is unavailable: " + error.message);
    const names = new Set((data ?? []).map((b) => b.name));
    if (!names.has(CMS_BUCKET)) {
      const r = await sb.storage.createBucket(CMS_BUCKET, { public: false });
      if (r.error && !/exist/i.test(r.error.message)) throw new Error("Could not create CMS storage: " + r.error.message);
    }
    if (!names.has(MEDIA_BUCKET)) {
      const r = await sb.storage.createBucket(MEDIA_BUCKET, {
        public: true,
        fileSizeLimit: 2 * 1024 * 1024,
        allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "image/svg+xml", "image/gif"],
      });
      if (r.error && !/exist/i.test(r.error.message)) throw new Error("Could not create media storage: " + r.error.message);
    }
  })().catch((e) => {
    bucketsReady = null;
    throw e;
  });
  return bucketsReady;
}

function isMissing(error: unknown) {
  const e = error as { statusCode?: string | number; status?: number; message?: string; originalError?: { status?: number } };
  return (
    String(e?.statusCode) === "404" ||
    e?.status === 404 ||
    e?.originalError?.status === 404 ||
    /not.?found|does not exist/i.test(e?.message ?? "")
  );
}

/** Reads a JSON document; a document that was never written gives the fallback. Other errors throw. */
export async function readDoc<T>(sb: Admin, name: string, fallback: T): Promise<T> {
  // No bucket check here: reads run on every page load, and a missing bucket simply reads as "not saved yet".
  const { data, error } = await sb.storage.from(CMS_BUCKET).download(`${name}.json`);
  if (error) {
    if (isMissing(error)) return structuredClone(fallback);
    throw new Error(`Could not read ${name}: ${error.message}`);
  }
  try {
    return JSON.parse(await data.text()) as T;
  } catch {
    throw new Error(`Stored ${name} data is damaged.`);
  }
}

/** Saved team roles, keyed by lower-case email (see src/lib/admin-roles.ts). */
export const ROLES_DOC = "team-roles";
/** Removed records and orders, kept so they can be restored (see record.remove and order.trash). */
export type TrashDoc = {
  entity: string;
  rec: { id: string; cells: string[]; data?: Record<string, string>; created_at?: string };
  /** For orders: the database row, put back as it was on restore. */
  row?: Record<string, unknown>;
  at: string;
  by: string;
};
/** Like WordPress, items stay in the trash for 30 days. */
export const TRASH_DAYS = 30;
export const freshTrash = (t: TrashDoc[]) => t.filter((x) => Date.now() - Date.parse(x.at) < TRASH_DAYS * 86_400_000);
export function readRoles(sb: Admin) {
  return readDoc<Record<string, string>>(sb, ROLES_DOC, {});
}

export async function writeDoc(sb: Admin, name: string, value: unknown) {
  await ensureBuckets(sb);
  const body = new Blob([JSON.stringify(value)], { type: "application/json" });
  const { error } = await sb.storage
    .from(CMS_BUCKET)
    .upload(`${name}.json`, body, { upsert: true, contentType: "application/json", cacheControl: "0" });
  if (error) throw new Error(`Could not save ${name}: ${error.message}`);
}

// Sensible starting rows for documents that were never saved: the store's real pages, FAQs and rules.
async function defaultRows(entity: DocEntity): Promise<Rec[]> {
  const d = today();
  if (entity === "pages")
    return [
      ["Homepage", "/", "Storefront"],
      ["Shop", "/shop", "Catalogue"],
      ["About", "/about", "Content"],
      ["Help centre", "/help", "Help"],
      ["Contact", "/contact", "Help"],
      ["Request a product", "/request-product", "Help"],
    ].map(([name, url, template], i) => ({ id: "PAGE-" + (i + 1), cells: [name!, url!, template!, d, "Published", "Edit"] }));
  if (entity === "policies")
    return [
      ["Privacy policy", "/privacy-policy"],
      ["Terms of service", "/terms-of-service"],
      ["Refund policy", "/refund-policy"],
      ["Delivery policy", "/delivery-policy"],
    ].map(([name, url], i) => ({ id: "POL-" + (i + 1), cells: [name!, url!, "Store owner", d, "Published", "Edit"] }));
  if (entity === "faqs") {
    const { faqs } = await import("@/help/faq-data");
    return faqs.map((f, i) => ({
      id: "FAQ-" + (i + 1),
      cells: [f.question, f.topic.charAt(0).toUpperCase() + f.topic.slice(1), "Help centre", String(i + 1), "Published", "Edit"],
      data: { Answer: f.answer },
    }));
  }
  if (entity === "rules")
    return [
      ["Payment confirmed", "Stock available", "Assign & deliver", "After admin confirms"],
      ["Payment confirmed", "Out of stock", "Queue order", "Until stock is added"],
      ["Payment pending", "Any stock", "No delivery", "Wait for payment"],
      ["Replacement approved", "Authorised staff", "Assign new record", "After approval"],
    ].map((c, i) => ({ id: "RULE-" + (i + 1), cells: [...c, "Enabled", "Edit"] as string[] }));
  if (entity === "notifications")
    return [
      ["Order confirmation", "Order created"],
      ["Account ready", "Order delivered"],
      ["Payment pending", "Payment initiated"],
      ["Password reset", "Reset requested"],
      ["Support reply", "Reply posted"],
    ].map((c, i) => ({ id: "NTF-" + (i + 1), cells: [...c, "Customer", "Email", "Enabled", "Edit"] as string[] }));
  return [];
}

export async function readRecords(sb: Admin, entity: DocEntity): Promise<Rec[]> {
  const stored = await readDoc<Rec[] | null>(sb, `records/${entity}`, null);
  return stored ?? (await defaultRows(entity));
}
export const writeRecords = (sb: Admin, entity: DocEntity, rows: Rec[]) => writeDoc(sb, `records/${entity}`, rows);

export const readStock = (sb: Admin) => readDoc<StockItem[]>(sb, "stock", []);
export const readDeliveries = (sb: Admin) => readDoc<Record<string, Delivery>>(sb, "deliveries", {});
export const readNotes = (sb: Admin) => readDoc<Record<string, string>>(sb, "notes", {});
export const readUi = (sb: Admin) =>
  readDoc<UiDoc>(sb, "ui", {
    settings: {},
    sections: ["Hero", "Brand strip", "Featured products", "Collections", "How it works", "FAQ block", "Request CTA"],
    fields: {},
  });
export const readActivity = (sb: Admin) => readDoc<Activity[]>(sb, "activity", []);

export async function logActivity(sb: Admin, actor: string, action: string, target: string, result = "Success") {
  try {
    const list = await readActivity(sb);
    list.unshift({ id: crypto.randomUUID(), time: new Date().toISOString(), actor, action, target, result });
    await writeDoc(sb, "activity", list.slice(0, 500));
  } catch (e) {
    console.error("[admin-cms] activity log failed", e);
  }
}

export const fulfilment = (status: string, delivered: boolean) =>
  delivered
    ? "Delivered"
    : status === "paid"
      ? "Awaiting delivery"
      : status === "test_paid"
        ? "Test payment"
        : status === "cancelled"
          ? "Cancelled"
          : status === "refunded"
            ? "Refunded"
            : "Awaiting payment";
export const payState = (status: string) =>
  status === "paid"
    ? "Paid"
    : status === "test_paid"
      ? "Test paid"
      : status === "cancelled"
        ? "Cancelled"
        : status === "refunded"
          ? "Refunded"
          : "Pending";
export const methodName = (m: string, gateway?: string | null) =>
  (m === "paystation" ? "PayStation" : m === "paystation-sandbox" ? "PayStation (test)" : m === "nagad" ? "Nagad" : "bKash") +
  (gateway ? " · " + gateway : "");

/** Everything the admin screens show, shaped as CMS datasets (headers + rows of display cells). */
export async function buildSnapshot(sb: Admin) {
  const [products, categories, orders, settings, roles, profiles, stock, deliveries, notes, ui, activity, savedRoles, trashDoc, ...docs] =
    await Promise.all([
      sb.from("products").select("*").order("sort"),
      sb.from("categories").select("*").order("sort"),
      sb.from("orders").select("*").order("created_at", { ascending: false }).limit(2000),
      sb.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      sb.from("user_roles").select("user_id,role").eq("role", "admin"),
      sb.from("profiles").select("id,name,phone,whatsapp"),
      readStock(sb),
      readDeliveries(sb),
      readNotes(sb),
      readUi(sb),
      readActivity(sb),
      readRoles(sb).catch(() => ({}) as Record<string, string>),
      readDoc<TrashDoc[]>(sb, "trash", []),
      ...DOC_ENTITIES.map((e) => readRecords(sb, e)),
    ]);
  for (const r of [products, categories, orders]) if (r.error) throw new Error("Could not load store data: " + r.error.message);
  const prod = products.data ?? [],
    cats = categories.data ?? [],
    ords = orders.data ?? [];
  const docMap = Object.fromEntries(DOC_ENTITIES.map((e, i) => [e, docs[i]])) as Record<DocEntity, Rec[]>;
  const catName = (id: string | null) => cats.find((c) => c.id === id)?.name ?? "Uncategorised";
  const available = (name: string) => stock.filter((s) => s.product === name && s.state === "Available").length;

  const datasets: Record<string, { headers: string[]; rows: Rec[] }> = {};
  const set = (k: string, rows: Rec[]) => (datasets[k] = { headers: HEADERS[k] ?? [], rows });

  set(
    "products",
    prod.map((p) => ({
      id: p.id,
      cells: [
        p.name + "\n" + p.slug,
        catName(p.category_id),
        `${available(p.name)} in stock`,
        taka(Number(p.price)),
        p.active ? "Published" : "Hidden",
        "Edit",
      ],
    })),
  );
  set(
    "categories",
    cats.map((c) => {
      const items = prod.filter((p) => p.category_id === c.id);
      return {
        id: c.id,
        cells: [
          c.name,
          items.slice(0, 2).map((p) => p.name).join(" · ") || c.slug,
          `${items.length} products`,
          String(c.sort),
          "Published",
          "Edit",
        ],
      };
    }),
  );
  set(
    "stock",
    stock.map((s) => ({
      id: s.id,
      cells: [s.id + "\n" + s.email, s.product, s.plan, s.added, s.state, "View"],
    })),
  );
  set(
    "orders",
    ords.map((o) => ({
      id: o.id,
      cells: [
        orderRef(o.id) + "\n" + payState(o.status),
        o.customer_name + "\n" + o.email,
        o.product_name,
        taka(Number(o.amount)),
        fulfilment(o.status, !!deliveries[o.id]),
        "View",
      ],
    })),
  );
  const byEmail = new Map<string, typeof ords>();
  for (const o of ords) {
    const k = o.email.toLowerCase();
    byEmail.set(k, [...(byEmail.get(k) ?? []), o]);
  }
  set(
    "customers",
    [...byEmail.entries()].map(([email, list]) => ({
      id: "C:" + email,
      cells: [
        list[0]!.customer_name + "\n" + list[0]!.phone,
        email,
        `${list.length} order${list.length === 1 ? "" : "s"}`,
        taka(list.filter((o) => o.status === "paid").reduce((s, o) => s + Number(o.amount), 0)),
        list.some((o) => o.status === "paid") ? "Active" : "Pending",
        "View",
      ],
    })),
  );
  set(
    "payments",
    ords.map((o) => ({
      id: o.id,
      cells: [
        o.trx_id || (o.payment_invoice ? "INV " + o.payment_invoice : "—"),
        orderRef(o.id) + " / " + o.customer_name,
        methodName(o.payment_method, o.gateway_method),
        taka(Number(o.amount)),
        payState(o.status),
        "View",
      ],
    })),
  );
  const names = [...new Set([...prod.map((p) => p.name), ...ords.map((o) => o.product_name)])];
  set(
    "reports",
    names.map((name) => {
      const paid = ords.filter((o) => o.product_name === name && o.status === "paid");
      const delivered = paid.filter((o) => deliveries[o.id]).length;
      const n = available(name);
      return {
        id: "R:" + name,
        cells: [
          name,
          `${delivered} delivered / ${paid.length} paid`,
          taka(paid.reduce((s, o) => s + Number(o.amount), 0)),
          "All time",
          n ? `${n} available` : "Out of stock",
          "View",
        ],
      };
    }),
  );
  const adminUsers = await Promise.all(
    (roles.data ?? []).map(async (r) => {
      const { data } = await sb.auth.admin.getUserById(r.user_id);
      return data.user;
    }),
  );
  set("team", [
    ...adminUsers.flatMap((u) =>
      u
        ? [
            {
              id: "U:" + u.id,
              cells: [
                profiles.data?.find((p) => p.id === u.id)?.name || (u.email ?? "").split("@")[0] || "Admin",
                u.email ?? "",
                roleFor(u.email ?? "", savedRoles),
                u.last_sign_in_at ? stamp(u.last_sign_in_at) : "Not signed in yet",
                // Invited people have an account (created by the invite) but have not signed in yet.
                u.last_sign_in_at ? "Active" : "Invited",
                "Manage",
              ],
            },
          ]
        : [],
    ),
    ...docMap.team.filter((t) => !adminUsers.some((u) => u?.email?.toLowerCase() === t.cells[1]?.toLowerCase())),
  ]);
  set(
    "activity",
    activity.map((a) => ({ id: a.id, cells: [stamp(a.time), a.actor, a.action, a.target, a.result, "Details"] })),
  );
  for (const e of DOC_ENTITIES) if (e !== "team") set(e, docMap[e]);

  const paidOrders = ords.filter((o) => o.status === "paid");
  const sixWeeks = Date.now() - 42 * 864e5;
  const recentPaid = paidOrders.filter((o) => new Date(o.created_at).getTime() >= sixWeeks);
  const weeks = Array.from({ length: 6 }, (_, i) => {
    const start = Date.now() - (6 - i) * 7 * 864e5,
      end = start + 7 * 864e5;
    return recentPaid
      .filter((o) => {
        const t = new Date(o.created_at).getTime();
        return t >= start && t < end;
      })
      .reduce((s, o) => s + Number(o.amount), 0);
  });
  const stats = {
    revenue6w: recentPaid.reduce((s, o) => s + Number(o.amount), 0),
    delivered6w: recentPaid.filter((o) => deliveries[o.id]).length,
    paid6w: recentPaid.length,
    awaitingDelivery: paidOrders.filter((o) => !deliveries[o.id]).length,
    awaitingPayment: ords.filter((o) => o.status === "pending").length,
    availableStock: stock.filter((s) => s.state === "Available").length,
    lowStockProducts: prod.filter((p) => p.active && available(p.name) < 1).length,
    openTickets: docMap.tickets.filter((t) => !/resolved|closed/i.test(t.cells[4] ?? "")).length,
    refundsOpen: docMap.refunds.filter((r) => /review|new|pending/i.test(r.cells[4] ?? "")).length,
    products: prod.length,
    orders: ords.length,
    weeks,
  };

  // Trash (WordPress-style): what was removed in the last 30 days, newest first, with enough to recognise it.
  const trash = trashDoc
    .filter((t) => Date.now() - Date.parse(t.at) < TRASH_DAYS * 86_400_000)
    .map((t) => {
      const o = t.row as { customer_name?: string; product_name?: string; amount?: number } | undefined;
      const label = t.entity === "orders"
        ? `${orderRef(t.rec.id)} · ${o?.customer_name ?? ""} · ${o?.product_name ?? ""}${o?.amount != null ? " · " + taka(Number(o.amount)) : ""}`
        : [(t.rec.cells[0] ?? t.rec.id).split("\n")[0], t.rec.cells[1]].filter(Boolean).join(" · ");
      return { entity: t.entity, id: t.rec.id, label, at: stamp(t.at), by: t.by };
    });
  return {
    trash,
    datasets,
    stats,
    products: prod.map((p) => ({ ...p, price: Number(p.price), old_price: p.old_price == null ? null : Number(p.old_price) })),
    categories: cats,
    orders: ords.map((o) => ({ ...o, amount: Number(o.amount) })),
    stock,
    deliveries,
    notes,
    ui,
    settings: settings.data ?? null,
    generatedAt: new Date().toISOString(),
  };
}
export type AdminSnapshot = Awaited<ReturnType<typeof buildSnapshot>>;
