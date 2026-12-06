import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { can, isRole, mayRun, REMOVE_ACCESS, roleFor, type Role } from "./admin-roles";

// Admin CMS (/pv-panel-bc4b658d) server functions. Every call checks the admin role on the server;
// writes use the service role after that check. See src/lib/admin-cms.server.ts for where data lives.

type Ctx = { supabase: any; userId: string; claims?: { email?: string } };
/** Checks the admin role and returns who is acting and their team role (Owner, Admin, Manager, …). */
async function requireAdmin(context: Ctx): Promise<{ email: string; role: Role }> {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error || !data) throw new Error("Only an admin can do this.");
  const email = String(context.claims?.email ?? "").toLowerCase();
  const cms = await import("./admin-cms.server");
  const saved = await cms.readRoles(await cms.adminClient());
  return { email: email || "Admin", role: roleFor(email, saved) };
}

/** Removes what a role may not see from the admin data, so it never reaches that member's browser. */
function forRole(snap: Awaited<ReturnType<typeof import("./admin-cms.server").buildSnapshot>>, role: Role) {
  const datasetArea: Record<string, Parameters<typeof can>[1]> = {
    products: "catalog", plans: "catalog", categories: "catalog", stock: "stock", orders: "orders",
    customers: "customers", payments: "payments", refunds: "refunds", coupons: "coupons", pages: "website",
    navigation: "website", media: "website", faqs: "website", policies: "website", tickets: "support",
    requests: "support", reports: "reports", rules: "settings", notifications: "settings", team: "team",
    roles: "team", activity: "activity",
  };
  const datasets = Object.fromEntries(
    Object.entries(snap.datasets).filter(([k]) => !datasetArea[k] || can(role, datasetArea[k]!)),
  ) as typeof snap.datasets;
  const sees = (...areas: Parameters<typeof can>[1][]) => areas.some((x) => can(role, x));
  const money = sees("orders", "payments", "reports");
  return {
    ...snap,
    datasets,
    stats: money ? snap.stats : { ...snap.stats, revenue6w: 0, weeks: snap.stats.weeks.map(() => 0) },
    orders: sees("orders", "payments", "customers", "reports", "refunds") ? snap.orders : [],
    stock: sees("stock", "orders") ? snap.stock : [],
    deliveries: sees("orders", "stock") ? snap.deliveries : {},
    notes: sees("orders", "customers") ? snap.notes : {},
    settings: sees("settings") ? snap.settings : null,
    trash: snap.trash.filter((t) => can(role, t.entity === "orders" ? "payments" : datasetArea[t.entity] ?? "settings")),
  };
}

export const getAdminSnapshot = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const me = await requireAdmin(context as Ctx);
    const cms = await import("./admin-cms.server");
    const sb = await cms.adminClient();
    const saved = await cms.readRoles(sb);
    const ownerEmail = Object.keys(saved).find((e) => saved[e] === "Owner") ?? "";
    return { ...forRole(await cms.buildSnapshot(sb), me.role), me: { ...me, ownerEmail } };
  });

const text = (max = 2000) => z.string().trim().max(max);
const credential = z
  .string()
  .trim()
  .min(1)
  .max(4000)
  .refine((v) => /Email:\s*\S+/i.test(v) && /Password:\s*\S+/i.test(v) && /Login:\s*\S+/i.test(v), {
    message: "Include Email, Password and Login in the account information.",
  });
const docEntity = z.enum([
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
]);

const Action = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("product.save"),
    id: z.string().uuid().optional(),
    name: text(120).min(1),
    slug: text(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "URL slug: use lowercase letters, numbers and dashes."),
    category: text(120),
    price: z.number().min(0).max(10_000_000),
    tagline: text(500).optional(),
    description: text(10000).optional(),
    active: z.boolean(),
    sort: z.number().int().min(0).max(100000).optional(),
    image_url: text(1000).optional(),
    old_price: z.number().min(0).max(10_000_000).nullable().optional(),
    featured: z.boolean().optional(),
  }),
  z.object({ type: z.literal("product.archive"), id: z.string().uuid() }),
  z.object({
    type: z.literal("category.save"),
    id: z.string().uuid().optional(),
    name: text(120).min(1),
    slug: text(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "URL slug: use lowercase letters, numbers and dashes."),
    sort: z.number().int().min(0).max(100000),
    // Category image shown on the home page tiles (an uploaded media URL); null removes it, undefined keeps it.
    icon: z.string().trim().max(1000).regex(/^https:\/\/\S+$/, "Use an uploaded image.").nullable().optional(),
  }),
  z.object({ type: z.literal("category.delete"), id: z.string().uuid() }),
  z.object({
    type: z.literal("order.status"),
    id: z.string().uuid(),
    status: z.enum(["pending", "paid", "test_paid", "cancelled", "refunded"]),
  }),
  z.object({ type: z.literal("note.save"), key: text(200).min(1), note: text(5000) }),
  z.object({
    type: z.literal("order.deliver"),
    orderId: z.string().uuid(),
    stockId: text(40).optional(),
    credential: credential.optional(),
    note: text(1000).optional(),
    replacement: z.boolean().default(false),
    reason: text(1000).optional(),
    retireOriginal: z.boolean().default(false),
  }),
  z.object({
    type: z.literal("stock.add"),
    product: text(120).min(1),
    plan: text(120),
    credential,
    note: text(1000).optional(),
    supplier: text(200).optional(),
    cost: text(40).optional(),
  }),
  z.object({
    type: z.literal("stock.import"),
    product: text(120).min(1),
    plan: text(120),
    blocks: z.array(credential).min(1).max(500),
  }),
  z.object({
    type: z.literal("stock.update"),
    id: text(40).min(1),
    credential: credential.optional(),
    state: z.enum(["Available", "Retired"]).optional(),
  }),
  z.object({ type: z.literal("stock.remove"), id: text(40).min(1) }),
  z.object({
    type: z.literal("record.save"),
    entity: docEntity,
    id: text(80).optional(),
    cells: z.array(text(4000)).max(8),
    data: z.record(z.string(), text(20000)).optional(),
  }),
  z.object({ type: z.literal("record.remove"), entity: docEntity, id: text(80).min(1) }),
  z.object({ type: z.literal("record.restore"), entity: docEntity, id: text(80).min(1) }),
  z.object({ type: z.literal("product.visibility"), id: z.string().uuid(), active: z.boolean() }),
  z.object({ type: z.literal("order.trash"), id: z.string().uuid() }),
  z.object({ type: z.literal("order.restore"), id: z.string().uuid() }),
  z.object({ type: z.literal("trash.purge"), entity: z.union([docEntity, z.literal("orders")]), id: text(80).min(1) }),
  z.object({
    type: z.literal("settings.store"),
    site_name: text(120).optional(),
    announcement: text(500).optional(),
    footer_text: text(1000).optional(),
    whatsapp: text(40).optional(),
    bkash_number: text(20).optional(),
    nagad_number: text(20).optional(),
  }),
  z.object({
    type: z.literal("ui.save"),
    settings: z.record(z.string(), z.boolean()).optional(),
    sections: z.array(text(80)).max(30).optional(),
    group: text(120).optional(),
    fields: z.record(z.string(), text(20000)).optional(),
    publish: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("team.invite"),
    name: text(120).min(1),
    email: z.string().trim().toLowerCase().email(),
    role: text(40),
  }),
  z.object({
    type: z.literal("media.upload"),
    name: text(200).min(1),
    mime: z.enum(["image/png", "image/jpeg", "image/webp", "image/svg+xml", "image/gif"]),
    base64: z.string().max(5_600_000),
  }),
]);
export type AdminAction = z.input<typeof Action>;

type TrashItem = import("./admin-cms.server").TrashDoc;
const emailOf = (c: string) => c.match(/Email:\s*([^\n]+)/i)?.[1]?.trim() ?? "";
const dateNow = () =>
  new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });

export const runAdminAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Action.parse(d))
  .handler(async ({ data: a, context }) => {
    const me = await requireAdmin(context as Ctx);
    if (!mayRun(me.role, a)) throw new Error(`Your role (${me.role}) cannot do this. Ask the store owner.`);
    const actor = me.email;
    const cms = await import("./admin-cms.server");
    const sb = await cms.adminClient();
    const log = (action: string, target: string) => cms.logActivity(sb, actor, action, target);
    const out: { id?: string; url?: string; count?: number; message?: string } = {};

    switch (a.type) {
      case "product.save": {
        let category_id: string | null = null;
        if (a.category) {
          const { data: c } = await sb.from("categories").select("id").eq("name", a.category).maybeSingle();
          category_id = c?.id ?? null;
        }
        const row = {
          name: a.name,
          slug: a.slug,
          price: a.price,
          active: a.active,
          category_id,
          ...(a.tagline !== undefined ? { tagline: a.tagline } : {}),
          ...(a.description !== undefined ? { description: a.description } : {}),
          ...(a.sort !== undefined ? { sort: a.sort } : {}),
          ...(a.image_url ? { image_url: a.image_url } : {}),
          ...(a.old_price !== undefined ? { old_price: a.old_price && a.old_price > a.price ? a.old_price : null } : {}),
          ...(a.featured !== undefined ? { featured: a.featured } : {}),
        };
        const r = a.id
          ? await sb.from("products").update(row).eq("id", a.id).select("id").single()
          : await sb.from("products").insert(row).select("id").single();
        if (r.error) throw new Error(/duplicate|unique/i.test(r.error.message) ? "This URL slug is already used by another product." : "Could not save the product.");
        out.id = r.data.id;
        await log(a.id ? "Updated product" : "Created product", a.name);
        break;
      }
      case "product.archive": {
        const r = await sb.from("products").update({ active: false }).eq("id", a.id).select("name").single();
        if (r.error) throw new Error("Could not archive the product.");
        await log("Archived product (hidden from store)", r.data.name);
        break;
      }
      case "category.save": {
        const row = { name: a.name, slug: a.slug, sort: a.sort, ...(a.icon !== undefined ? { icon: a.icon } : {}) };
        const r = a.id
          ? await sb.from("categories").update(row).eq("id", a.id).select("id").single()
          : await sb.from("categories").insert(row).select("id").single();
        if (r.error) throw new Error(/duplicate|unique/i.test(r.error.message) ? "This URL slug is already used." : "Could not save the category.");
        out.id = r.data.id;
        await log(a.id ? "Updated category" : "Created category", a.name);
        break;
      }
      case "category.delete": {
        const r = await sb.from("categories").delete().eq("id", a.id).select("name").single();
        if (r.error) throw new Error("Could not delete the category.");
        await log("Deleted category", r.data.name);
        break;
      }
      case "order.status": {
        const r = await sb
          .from("orders")
          .update({ status: a.status, ...(a.status === "paid" ? { paid_at: new Date().toISOString() } : {}) })
          .eq("id", a.id)
          .select("id")
          .single();
        if (r.error) throw new Error("Could not update the order.");
        await log("Order status → " + a.status, cms.orderRef(a.id));
        break;
      }
      case "note.save": {
        const notes = await cms.readNotes(sb);
        notes[a.key] = a.note;
        await cms.writeDoc(sb, "notes", notes);
        await log("Saved internal note", a.key.replace(/^order:(.{8}).*/, (_, id) => "#" + id.toUpperCase()));
        break;
      }
      case "order.deliver": {
        const { data: order, error } = await sb.from("orders").select("id,status,product_name").eq("id", a.orderId).maybeSingle();
        if (error || !order) throw new Error("Order not found.");
        if (order.status !== "paid") throw new Error("Only paid orders can be delivered. Confirm the payment first.");
        const [stock, deliveries] = await Promise.all([cms.readStock(sb), cms.readDeliveries(sb)]);
        const existing = deliveries[a.orderId];
        if (existing && !a.replacement) throw new Error("This order already has a delivered account. Use Create replacement.");
        if (!existing && a.replacement) throw new Error("This order has no delivery to replace yet.");
        let details = a.credential ?? "";
        let item: (typeof stock)[number] | undefined;
        if (a.stockId) {
          item = stock.find((s) => s.id === a.stockId);
          if (!item) throw new Error("That stock record no longer exists.");
          if (item.state !== "Available") throw new Error("That account is already assigned. Choose another one.");
          details ||= item.credential;
          item.state = "Assigned";
          item.orderId = a.orderId;
        }
        if (!details) throw new Error("Choose an available account or enter the complete account information.");
        if (a.replacement && a.retireOriginal && existing?.stockId) {
          const old = stock.find((s) => s.id === existing.stockId);
          if (old) old.state = "Retired";
        }
        const at = new Date().toISOString();
        deliveries[a.orderId] = {
          current: details,
          stockId: item?.id ?? (a.replacement ? undefined : existing?.stockId),
          note: a.note || existing?.note,
          deliveredAt: existing?.deliveredAt ?? at,
          history: [
            ...(existing?.history ?? []),
            { details, at, stockId: item?.id, reason: a.reason, by: actor },
          ],
        };
        if (item) await cms.writeDoc(sb, "stock", stock);
        await cms.writeDoc(sb, "deliveries", deliveries);
        await log(a.replacement ? "Delivered replacement account" : "Delivered account", cms.orderRef(a.orderId) + (item ? " · " + item.id : ""));
        if (item) out.id = item.id;
        break;
      }
      case "stock.add":
      case "stock.import": {
        const stock = await cms.readStock(sb);
        const seen = new Set(stock.map((s) => s.email.toLowerCase()));
        const blocks = a.type === "stock.add" ? [a.credential] : a.blocks;
        let added = 0;
        for (const block of blocks) {
          const email = emailOf(block);
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid email in account information: " + email);
          if (seen.has(email.toLowerCase())) {
            if (a.type === "stock.add") throw new Error("This email is already in account stock.");
            continue;
          }
          seen.add(email.toLowerCase());
          const id = cms.shortId("ACC");
          stock.unshift({
            id,
            product: a.product,
            plan: a.plan,
            email,
            credential: block,
            note: a.type === "stock.add" ? (a.note ?? "") : "",
            supplier: a.type === "stock.add" ? (a.supplier ?? "") : "",
            cost: a.type === "stock.add" ? (a.cost ?? "") : "",
            state: "Available",
            added: dateNow(),
          });
          out.id ??= id;
          added++;
        }
        await cms.writeDoc(sb, "stock", stock);
        out.count = added;
        await log(`Added ${added} account${added === 1 ? "" : "s"} to stock`, a.product);
        break;
      }
      case "stock.update": {
        const stock = await cms.readStock(sb);
        const item = stock.find((s) => s.id === a.id);
        if (!item) throw new Error("Stock record not found.");
        if (a.credential) {
          item.credential = a.credential;
          item.email = emailOf(a.credential);
        }
        if (a.state) {
          if (item.state === "Assigned") throw new Error("An assigned account stays with its order.");
          item.state = a.state;
        }
        await cms.writeDoc(sb, "stock", stock);
        await log("Updated stock record", item.id);
        break;
      }
      case "stock.remove": {
        const stock = await cms.readStock(sb);
        const item = stock.find((s) => s.id === a.id);
        if (item?.state === "Assigned") throw new Error("An assigned account stays with its order history.");
        await cms.writeDoc(sb, "stock", stock.filter((s) => s.id !== a.id));
        await log("Removed stock record", a.id);
        break;
      }
      case "record.save": {
        const rows = await cms.readRecords(sb, a.entity);
        const id = a.id && a.id !== "new" ? a.id : cms.shortId(a.entity.slice(0, 4).toUpperCase());
        const prev = rows.find((r) => r.id === id);
        const headers = cms.HEADERS[a.entity] ?? [];
        const cells = headers.map((_, i) => a.cells[i] ?? prev?.cells[i] ?? (i === headers.length - 1 ? "Edit" : ""));
        const rec = { id, cells, data: { ...prev?.data, ...a.data }, created_at: prev?.created_at ?? new Date().toISOString() };
        await cms.writeRecords(sb, a.entity, prev ? rows.map((r) => (r.id === id ? rec : r)) : [rec, ...rows]);
        out.id = id;
        await log(`Saved ${a.entity.replace(/s$/, "")}`, (cells[0] ?? "").split("\n")[0] ?? "");
        break;
      }
      case "record.remove": {
        const rows = await cms.readRecords(sb, a.entity);
        const gone = rows.find((r) => r.id === a.id);
        await cms.writeRecords(sb, a.entity, rows.filter((r) => r.id !== a.id));
        // Removed records go to a trash list first, so "Undo" can bring them back.
        if (gone) {
          const trash = await cms.readDoc<TrashItem[]>(sb, "trash", []);
          await cms.writeDoc(sb, "trash", cms.freshTrash([{ entity: a.entity, rec: gone, at: new Date().toISOString(), by: actor }, ...trash]).slice(0, 300));
        }
        await log(`Removed ${a.entity.replace(/s$/, "")}`, (gone?.cells[0] ?? a.id).split("\n")[0] ?? a.id);
        break;
      }
      case "record.restore": {
        const trash = await cms.readDoc<TrashItem[]>(sb, "trash", []);
        const item = trash.find((t) => t.entity === a.entity && t.rec.id === a.id);
        if (!item) throw new Error("This item can no longer be restored.");
        const rows = await cms.readRecords(sb, a.entity);
        if (!rows.some((r) => r.id === a.id)) await cms.writeRecords(sb, a.entity, [item.rec, ...rows]);
        await cms.writeDoc(sb, "trash", trash.filter((t) => t !== item));
        await log(`Restored ${a.entity.replace(/s$/, "")}`, (item.rec.cells[0] ?? a.id).split("\n")[0] ?? a.id);
        break;
      }
      case "order.trash": {
        // Only orders that were never paid: paid, refunded and delivered orders are the store's sales record.
        const { data: o } = await sb.from("orders").select("*").eq("id", a.id).maybeSingle();
        if (!o) throw new Error("This order no longer exists.");
        if (["paid", "refunded"].includes(o.status) || (await cms.readDeliveries(sb))[a.id])
          throw new Error("Paid, refunded or delivered orders are kept for your records.");
        if (o.status === "pending" && Date.now() - Date.parse(o.created_at) < 60 * 60_000)
          throw new Error("This order is less than an hour old and the buyer may still be paying. Try again later.");
        const trash = await cms.readDoc<TrashItem[]>(sb, "trash", []);
        await cms.writeDoc(sb, "trash", cms.freshTrash([{ entity: "orders", rec: { id: o.id, cells: [], data: {} }, row: o, at: new Date().toISOString(), by: actor }, ...trash]).slice(0, 300));
        const r = await sb.from("orders").delete().eq("id", a.id);
        if (r.error) throw new Error("Could not remove the order.");
        await log("Moved order to trash", cms.orderRef(a.id));
        break;
      }
      case "order.restore": {
        const trash = await cms.readDoc<TrashItem[]>(sb, "trash", []);
        const item = trash.find((t) => t.entity === "orders" && t.rec.id === a.id && t.row);
        if (!item) throw new Error("This order can no longer be restored.");
        const r = await sb.from("orders").upsert(item.row as never, { onConflict: "id" });
        if (r.error) throw new Error("Could not restore the order.");
        await cms.writeDoc(sb, "trash", trash.filter((t) => t !== item));
        await log("Restored order", cms.orderRef(a.id));
        break;
      }
      case "trash.purge": {
        const trash = await cms.readDoc<TrashItem[]>(sb, "trash", []);
        const item = trash.find((t) => t.entity === a.entity && t.rec.id === a.id);
        await cms.writeDoc(sb, "trash", cms.freshTrash(trash.filter((t) => t !== item)));
        await log("Deleted permanently from trash", a.entity === "orders" ? cms.orderRef(a.id) : (item?.rec.cells[0] ?? a.id).split("\n")[0] ?? a.id);
        break;
      }
      case "product.visibility": {
        const r = await sb.from("products").update({ active: a.active }).eq("id", a.id).select("name").single();
        if (r.error) throw new Error("Could not change the product.");
        await log(a.active ? "Showed product in store" : "Hid product from store", r.data.name);
        break;
      }
      case "settings.store": {
        const { type: _t, ...fields } = a;
        const clean = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)) as Record<string, string>;
        if (Object.keys(clean).length) {
          const r = await sb.from("site_settings").update(clean as never).eq("id", 1);
          if (r.error) throw new Error("Could not save store settings.");
        }
        await log("Updated store settings", Object.keys(clean).join(", ") || "—");
        break;
      }
      case "ui.save": {
        const ui = await cms.readUi(sb);
        if (a.settings) ui.settings = { ...ui.settings, ...a.settings };
        if (a.sections) ui.sections = a.sections;
        if (a.group && a.fields) ui.fields[a.group] = { ...ui.fields[a.group], ...a.fields };
        if (a.publish) ui.publishedAt = new Date().toISOString();
        await cms.writeDoc(sb, "ui", ui);
        if (a.publish || a.group) await log(a.publish ? "Published website changes" : "Saved settings", a.group ?? "Website");
        break;
      }
      case "team.invite": {
        const role = a.role === REMOVE_ACCESS ? REMOVE_ACCESS : isRole(a.role) ? a.role : "Admin";
        const saved = await cms.readRoles(sb);
        const { data: list } = await sb.auth.admin.listUsers({ perPage: 1000 });
        const users = list?.users ?? [];
        const { data: roleRows } = await sb.from("user_roles").select("user_id").eq("role", "admin");
        const adminEmails = users
          .filter((u) => roleRows?.some((r: { user_id: string }) => r.user_id === u.id))
          .map((u) => (u.email ?? "").toLowerCase())
          .filter(Boolean);
        // The first time roles are changed, write down who the owners are (every current admin), so that
        // saving a role for someone new never takes owner access away from the people running the store.
        if (!Object.values(saved).includes("Owner")) for (const e of adminEmails) saved[e] ??= "Owner";
        const owners = () => adminEmails.filter((e) => saved[e] === "Owner");
        const user = users.find((u) => u.email?.toLowerCase() === a.email);
        const team = await cms.readRecords(sb, "team");
        const others = team.filter((r) => r.cells[1]?.toLowerCase() !== a.email);

        if (role === REMOVE_ACCESS) {
          if (a.email === me.email) throw new Error("You cannot remove your own access.");
          if (saved[a.email] === "Owner" && owners().length <= 1) throw new Error("The store needs at least one owner.");
          if (user) {
            const r = await sb.from("user_roles").delete().eq("user_id", user.id).eq("role", "admin");
            if (r.error) throw new Error("Could not remove admin access.");
          }
          delete saved[a.email];
          await cms.writeDoc(sb, cms.ROLES_DOC, saved);
          await cms.writeRecords(sb, "team", others);
          await log("Removed admin access", a.email);
          out.message = `${a.email} can no longer open the admin.`;
          break;
        }
        if (a.email === me.email && role !== "Owner" && saved[a.email] === "Owner" && owners().length <= 1)
          throw new Error("You are the only owner. Make someone else an owner first.");

        const origin = new URL(getRequest().url).origin;
        let userId = user?.id;
        if (!user) {
          // New person: Supabase creates the account and emails them a link to set a password.
          const inv = await sb.auth.admin.inviteUserByEmail(a.email, {
            redirectTo: `${origin}/new-password?invite=1`,
            data: { name: a.name },
          });
          if (inv.error || !inv.data.user)
            throw new Error(
              /rate|limit/i.test(inv.error?.message ?? "")
                ? "Too many emails were sent just now. Please try again in an hour."
                : "Could not send the invitation email.",
            );
          userId = inv.data.user.id;
          out.message = `Invitation email sent to ${a.email}. They set a password from the link, then sign in to the admin.`;
        } else if (!adminEmails.includes(a.email)) {
          // Has a customer account already: email a link to set a password they can use for the admin.
          const r = await sb.auth.resetPasswordForEmail(a.email, { redirectTo: `${origin}/new-password` });
          out.message = r.error
            ? `${a.email} has admin access as ${role}. The email could not be sent: they can sign in with their current password or use "Forgot password".`
            : `${a.email} already had an account. Admin access given as ${role}, and an email was sent to set a password.`;
        } else {
          out.message = `${a.email} is now ${role}.`;
        }
        const r = await sb.from("user_roles").upsert({ user_id: userId!, role: "admin" }, { onConflict: "user_id,role" });
        if (r.error) throw new Error("Could not grant admin access.");
        saved[a.email] = role;
        await cms.writeDoc(sb, cms.ROLES_DOC, saved);
        await cms.writeRecords(sb, "team", others);
        await log(user ? `Set role to ${role}` : `Invited as ${role}`, a.email);
        out.id = "U:" + userId;
        break;
      }
      case "media.upload": {
        await cms.ensureBuckets(sb);
        const bytes = Uint8Array.from(atob(a.base64), (c) => c.charCodeAt(0));
        if (bytes.byteLength > 4 * 1024 * 1024) throw new Error("Choose an image smaller than 4 MB.");
        const safe = a.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-80);
        const path = `${Date.now()}-${safe}`;
        const up = await sb.storage.from(cms.MEDIA_BUCKET).upload(path, bytes, { contentType: a.mime, upsert: false });
        if (up.error) throw new Error("Could not upload the image.");
        out.url = sb.storage.from(cms.MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
        const rows = await cms.readRecords(sb, "media");
        const rec = { id: cms.shortId("MED"), cells: [a.name, path, "Uploads", dateNow(), "Published", "View"], data: { url: out.url } };
        await cms.writeRecords(sb, "media", [rec, ...rows]);
        out.id = rec.id;
        await log("Uploaded media", a.name);
        break;
      }
    }
    return out;
  });

// Public: contact and product-request forms from the help pages become support tickets / product requests.
export const submitHelpRequest = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        kind: z.enum(["contact", "request"]),
        name: text(120).min(1),
        email: z.string().trim().toLowerCase().email(),
        order: text(80).optional(),
        subject: text(200).optional(),
        product: text(200).optional(),
        plan: text(120).optional(),
        message: text(5000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const cms = await import("./admin-cms.server");
    const sb = await cms.adminClient();
    const when = new Date().toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" });
    if (data.kind === "contact") {
      const rows = await cms.readRecords(sb, "tickets");
      if (rows.length > 5000) throw new Error("Support is busy. Please message us on WhatsApp.");
      const id = cms.shortId("SUP");
      rows.unshift({
        id,
        cells: [id + "\n" + (data.subject || "Support request"), data.name + "\n" + data.email, data.order || "—", when, "Open", "Reply"],
        data: { Message: data.message ?? "", email: data.email },
        created_at: new Date().toISOString(),
      });
      await cms.writeRecords(sb, "tickets", rows);
      return { id };
    }
    const rows = await cms.readRecords(sb, "requests");
    if (rows.length > 5000) throw new Error("Requests are busy. Please message us on WhatsApp.");
    const id = cms.shortId("REQ");
    rows.unshift({
      id,
      cells: [id + " / " + (data.product || "Product"), data.email, data.plan || "Any", when, "New", "Review"],
      data: { "Customer note": data.message ?? "", name: data.name },
      created_at: new Date().toISOString(),
    });
    await cms.writeRecords(sb, "requests", rows);
    return { id };
  });
