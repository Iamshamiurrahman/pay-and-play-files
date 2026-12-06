// Coupon rules, as set in admin → Coupons (coupon editor fields). Pure helpers: safe for tests and server code.
// The browser never decides a discount: checkout asks the server, and the server recomputes it when the
// order is created, so the amount sent to PayStation is always the server's.

export type CouponRecord = { id: string; cells: string[]; data?: Record<string, string> };
export type CouponLine = { slug: string; price: number; quantity: number; category: string };
export type CouponUse = { code: string; email: string; discount: number; at: string; paid?: boolean };
export type CouponQuote =
  | { ok: true; code: string; discount: number; label: string; lines: Record<string, number> }
  | { ok: false; message: string };

/** PayStation will not take a payment below this, so a coupon never brings the total under it. */
export const MIN_PAYABLE = 10;
/** A checkout that was opened but not paid holds its coupon use this long. */
export const HOLD_MINUTES = 30;

export const normalizeCode = (code: string) => String(code ?? "").trim().toUpperCase();
const num = (v?: string) => {
  const n = Number(String(v ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Start of a calendar day in Bangladesh time (UTC+6), from "1 Dec 2026", "Dec 1, 2026" or "2026-12-01". */
export function dhakaDay(value?: string): number | null {
  const v = String(value ?? "").trim().toLowerCase();
  if (!v) return null;
  let y: number, m: number, d: number;
  let r = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (r) [y, m, d] = [+r[1]!, +r[2]! - 1, +r[3]!];
  else if ((r = v.match(/^(\d{1,2})\s+([a-z]{3})[a-z]*\.?,?\s+(\d{4})$/))) [d, m, y] = [+r[1]!, MONTHS.indexOf(r[2]!), +r[3]!];
  else if ((r = v.match(/^([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})$/))) [m, d, y] = [MONTHS.indexOf(r[1]!), +r[2]!, +r[3]!];
  else if ((r = v.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/))) [d, m, y] = [+r[1]!, +r[2]! - 1, +r[3]!];
  else return null;
  if (m < 0 || m > 11 || d < 1 || d > 31) return null;
  return Date.UTC(y, m, d) - 6 * 3600_000;
}

/** Uses that count against a limit: paid ones, and unpaid checkouts still inside the hold window. */
export function countedUses(uses: CouponUse[], code: string, now: number, email?: string) {
  const hold = HOLD_MINUTES * 60_000;
  return uses.filter(
    (u) =>
      u.code === code &&
      (u.paid || now - Date.parse(u.at) < hold) &&
      (email === undefined || u.email === email.toLowerCase()),
  ).length;
}

const taka = (n: number) => "৳ " + Math.round(n).toLocaleString("en-US");

/**
 * Checks a code against the cart and returns the discount, split per product (slug → taka off).
 * `email` is checked against "Limit per customer" when known (it is at payment time).
 */
export function quoteCoupon(
  coupons: CouponRecord[],
  input: string,
  lines: CouponLine[],
  uses: CouponUse[],
  opts: { now?: number; email?: string | undefined } = {},
): CouponQuote {
  const code = normalizeCode(input);
  const now = opts.now ?? Date.now();
  if (!code) return { ok: false, message: "Enter a coupon code." };
  const rec = coupons.find((c) => normalizeCode(c.cells[0] ?? c.data?.["Coupon code"] ?? "") === code);
  const bad = { ok: false as const, message: "This coupon code is not valid." };
  if (!rec || rec.cells[4] === "Disabled") return bad;
  const f = rec.data ?? {};

  const start = dhakaDay(f["Starts"]);
  if (start !== null && now < start) return { ok: false, message: "This coupon is not active yet." };
  const end = dhakaDay(f["Ends"]);
  if (end !== null && now >= end + 24 * 3600_000) return { ok: false, message: "This coupon has expired." };

  const limit = num(f["Total usage limit"]);
  if (limit > 0 && countedUses(uses, code, now) >= limit)
    return { ok: false, message: "This coupon has reached its usage limit." };
  const perCustomer = num(f["Limit per customer"]);
  if (perCustomer > 0 && opts.email && countedUses(uses, code, now, opts.email) >= perCustomer)
    return { ok: false, message: "You have already used this coupon." };

  const category = String(f["Eligible category"] ?? rec.cells[2] ?? "").trim();
  const all = !category || /^all( products)?$/i.test(category);
  const eligible = lines.filter((l) => all || l.category.trim().toLowerCase() === category.toLowerCase());
  const eligibleTotal = eligible.reduce((s, l) => s + l.price * l.quantity, 0);
  if (!(eligibleTotal > 0))
    return { ok: false, message: `This coupon only applies to ${category} products.` };
  const minimum = num(f["Minimum order (BDT)"]);
  if (minimum > 0 && eligibleTotal < minimum)
    return { ok: false, message: `Spend at least ${taka(minimum)}${all ? "" : ` on ${category} products`} to use this coupon.` };

  const rawValue = f["Discount value"] ?? rec.cells[1] ?? "";
  const value = num(rawValue);
  const percent = f["Discount type"] ? f["Discount type"] === "Percentage" : /%/.test(rawValue);
  let discount = percent ? (eligibleTotal * Math.min(value, 100)) / 100 : value;
  const cap = num(f["Maximum discount (BDT)"]);
  if (cap > 0) discount = Math.min(discount, cap);
  const cartTotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  discount = Math.floor(Math.min(discount, eligibleTotal, cartTotal - MIN_PAYABLE));
  if (!(discount > 0)) return { ok: false, message: "This coupon does not lower the price of your cart." };

  // Split across eligible products in proportion to their price (cumulative rounding: the parts add up
  // to the discount exactly and no product is discounted below zero).
  const split: Record<string, number> = {};
  let running = 0, given = 0;
  for (const l of eligible) {
    running += l.price * l.quantity;
    const upTo = Math.floor((discount * running) / eligibleTotal);
    split[l.slug] = (split[l.slug] ?? 0) + upTo - given;
    given = upTo;
  }
  return { ok: true, code, discount, label: percent ? `${value}% off` : `${taka(value)} off`, lines: split };
}

/** Admin "Usage" cell: "used / limit". */
export const usageCell = (used: number, limit?: string) => `${used} / ${num(limit) > 0 ? num(limit) : "∞"}`;
