// Server-only coupon storage. Coupons are admin-cms records ("coupons"); each checkout that used one is
// kept in the "coupon-uses" document, keyed by PayStation invoice, and marked paid when the invoice settles.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { quoteCoupon, usageCell, type CouponLine, type CouponUse } from "./coupons";

type Admin = SupabaseClient<Database>;
const USES_DOC = "coupon-uses";

async function store() {
  return import("./admin-cms.server");
}

export async function readCouponUses(sb: Admin) {
  const { readDoc } = await store();
  return readDoc<Record<string, CouponUse>>(sb, USES_DOC, {});
}

/** Cart lines with database prices and category names (the browser's prices are never used). */
export async function cartLines(sb: Admin, items: { slug: string; quantity: number }[]) {
  const [{ data: products }, { data: categories }] = await Promise.all([
    sb.from("products").select("id,slug,name,price,active,category_id").in("slug", items.map((i) => i.slug)),
    sb.from("categories").select("id,name"),
  ]);
  return items.map((i) => {
    const p = products?.find((r) => r.slug === i.slug && r.active);
    if (!p) throw new Error("A product in your cart is no longer available.");
    const category = categories?.find((c) => c.id === p.category_id)?.name ?? "";
    return { product: p, line: { slug: p.slug, price: Number(p.price), quantity: i.quantity, category } satisfies CouponLine };
  });
}

export async function quoteForCart(sb: Admin, code: string, lines: CouponLine[], email?: string) {
  const { readRecords } = await store();
  const [coupons, uses] = await Promise.all([readRecords(sb, "coupons"), readCouponUses(sb)]);
  return quoteCoupon(coupons, code, lines, Object.values(uses), { email });
}

/** Called when a checkout with a coupon was opened at PayStation. */
export async function holdCouponUse(sb: Admin, invoice: string, use: Omit<CouponUse, "at" | "paid">) {
  const { writeDoc } = await store();
  const uses = await readCouponUses(sb);
  uses[invoice] = { ...use, email: use.email.toLowerCase(), at: new Date().toISOString() };
  // Unpaid holds older than a week are dropped so the document stays small.
  const week = Date.now() - 7 * 86400_000;
  for (const [k, u] of Object.entries(uses)) if (!u.paid && Date.parse(u.at) < week) delete uses[k];
  await writeDoc(sb, USES_DOC, uses);
}

export async function releaseCouponUse(sb: Admin, invoice: string) {
  const { writeDoc } = await store();
  const uses = await readCouponUses(sb);
  if (!uses[invoice] || uses[invoice]!.paid) return;
  delete uses[invoice];
  await writeDoc(sb, USES_DOC, uses);
}

/** Paid invoice: count the use, and refresh the coupon's "used / limit" cell in admin. Never throws. */
export async function markCouponPaid(sb: Admin, invoice: string) {
  try {
    const { writeDoc, readRecords, writeRecords } = await store();
    const uses = await readCouponUses(sb);
    const use = uses[invoice];
    if (!use || use.paid) return;
    use.paid = true;
    await writeDoc(sb, USES_DOC, uses);
    const coupons = await readRecords(sb, "coupons");
    const rec = coupons.find((c) => String(c.cells[0] ?? "").trim().toUpperCase() === use.code);
    if (!rec) return;
    const used = Object.values(uses).filter((u) => u.code === use.code && u.paid).length;
    rec.cells[3] = usageCell(used, rec.data?.["Total usage limit"]);
    await writeRecords(sb, "coupons", coupons);
  } catch (e) {
    console.error("[coupons] could not record a paid coupon use:", invoice, e);
  }
}
