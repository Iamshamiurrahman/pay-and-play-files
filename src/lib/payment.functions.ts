import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { gatewayReady, invoicePattern, newInvoiceNumber } from "./paystation";

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        slug: z.string().trim().min(1).max(60),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(20),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(6).max(20),
  coupon: z.string().trim().max(40).optional(),
});

const itemsSchema = checkoutSchema.shape.items;

// Checks a coupon for the cart (Apply in cart/checkout). The discount is computed again at payment.
export const checkCoupon = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ code: z.string().trim().min(1).max(40), items: itemsSchema }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { cartLines, quoteForCart } = await import("./coupons.server");
    try {
      const lines = await cartLines(supabaseAdmin, data.items);
      const q = await quoteForCart(supabaseAdmin, data.code, lines.map((l) => l.line));
      return q.ok
        ? { ok: true as const, code: q.code, discount: q.discount, label: q.label }
        : { ok: false as const, message: q.message };
    } catch (e) {
      console.error("[coupons] check failed:", e);
      return { ok: false as const, message: "Could not check this coupon. Please try again." };
    }
  });

// Creates pending orders (prices from the database) and returns PayStation's hosted checkout URL.
export const startGatewayPayment = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => checkoutSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ps = await import("./paystation.server");
    const settings = await ps.loadGatewaySettings();
    const config = ps.configFor(settings);
    if (!gatewayReady(config))
      throw new Error("Online payment is not available right now. Please try again later.");

    const coupons = await import("./coupons.server");
    const lines = await coupons.cartLines(supabaseAdmin, data.items);
    let quote: { code: string; discount: number; lines: Record<string, number> } | null = null;
    if (data.coupon) {
      const q = await coupons.quoteForCart(supabaseAdmin, data.coupon, lines.map((l) => l.line), data.email);
      if (!q.ok) throw new Error(`Coupon: ${q.message}`);
      quote = q;
    }
    const invoice = newInvoiceNumber();
    const rows = lines.map(({ product: p, line }) => ({
      product_id: p.id,
      product_name: line.quantity > 1 ? `${p.name} × ${line.quantity}` : p.name,
      // Coupon discount is taken off the products it applies to, so the rows add up to what is charged.
      amount: line.price * line.quantity - (quote?.lines[line.slug] ?? 0),
      customer_name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      payment_method: ps.methodForMode(config.mode),
      trx_id: "",
      payment_invoice: invoice,
    }));
    const total = rows.reduce((s, r) => s + r.amount, 0);
    if (!(total > 0)) throw new Error("A product in your cart is no longer available.");

    const { data: created, error } = await supabaseAdmin.from("orders").insert(rows).select("id");
    if (error || !created) throw new Error("Could not place the order. Please try again.");
    if (quote)
      await coupons
        .holdCouponUse(supabaseAdmin, invoice, { code: quote.code, email: data.email, discount: quote.discount })
        .catch((e) => console.error("[coupons] hold failed:", e));

    const origin = new URL(getRequest().url).origin;
    let paymentUrl: string | null = null;
    try {
      paymentUrl = await ps.initiatePayment(config, {
        invoice,
        amount: total,
        name: data.name,
        phone: data.phone,
        email: data.email,
        callbackUrl: `${origin}/payment/paystation/${invoice}`,
        items: JSON.stringify(rows.map((r) => ({ name: r.product_name, amount: r.amount }))),
        reference: (created[0]?.id ?? invoice).slice(0, 8),
      });
    } catch (e) {
      console.error("[paystation] initiate error:", e);
    }
    if (!paymentUrl) {
      // No checkout page was opened, so these orders can never be paid: remove them.
      await supabaseAdmin
        .from("orders")
        .delete()
        .eq("payment_invoice", invoice)
        .eq("status", "pending");
      if (quote) await coupons.releaseCouponUse(supabaseAdmin, invoice).catch(() => {});
      throw new Error("Could not open the payment page. Please try again in a moment.");
    }
    return {
      paymentUrl,
      invoice,
      orderIds: created.map((o) => o.id),
      total,
      discount: quote?.discount ?? 0,
      test: config.mode === "sandbox",
    };
  });

// Called by the page PayStation sends the customer back to. Never trusts the callback query.
export const verifyGatewayPayment = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ invoice: z.string().trim().regex(invoicePattern) }).parse(d),
  )
  .handler(async ({ data }) => {
    const { settleInvoice } = await import("./paystation.server");
    return settleInvoice(data.invoice);
  });

async function assertAdmin(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || !data) throw new Error("Only an admin can change payment settings.");
  // Team roles (src/lib/admin-roles.ts): only owners see or change the gateway settings.
  const email = String((context as { claims?: { email?: string } }).claims?.email ?? "").toLowerCase();
  const cms = await import("./admin-cms.server");
  const { can, roleFor } = await import("./admin-roles");
  if (!can(roleFor(email, await cms.readRoles(await cms.adminClient())), "payment-settings"))
    throw new Error("Only the store owner can change payment settings.");
}

const mask = (v: string) => (v ? "••••" + v.slice(-2) : "");

export const getGatewayAdminSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { loadGatewaySettings } = await import("./paystation.server");
    const s = await loadGatewaySettings();
    // Passwords never leave the server; the panel only learns whether one is saved.
    return {
      enabled: s.enabled,
      mode: s.mode,
      sandbox_merchant_id: s.sandbox_merchant_id,
      live_merchant_id: s.live_merchant_id,
      sandbox_password_hint: mask(s.sandbox_password),
      live_password_hint: mask(s.live_password),
      pay_with_charge: s.pay_with_charge,
    };
  });

const saveSchema = z.object({
  enabled: z.boolean(),
  mode: z.enum(["sandbox", "live"]),
  sandbox_merchant_id: z.string().trim().max(80),
  live_merchant_id: z.string().trim().max(80),
  // Empty means "keep the saved password".
  sandbox_password: z.string().max(200),
  live_password: z.string().max(200),
  pay_with_charge: z.boolean(),
});

export const saveGatewayAdminSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => saveSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ps = await import("./paystation.server");
    const current = await ps.loadGatewaySettings();
    const next = {
      ...current,
      ...data,
      sandbox_password: data.sandbox_password || current.sandbox_password,
      live_password: data.live_password || current.live_password,
    };
    if (next.enabled && !gatewayReady(ps.configFor(next))) {
      throw new Error(
        `চালু করার আগে ${next.mode === "live" ? "Live" : "Sandbox"} Merchant ID আর Password দিন।`,
      );
    }
    const { error } = await supabaseAdmin
      .from("payment_gateway_settings")
      .upsert({ id: 1, ...next, updated_at: new Date().toISOString() });
    if (error)
      throw new Error("সেভ করা যায়নি। Database-এ payment_gateway_settings টেবিল আছে কিনা দেখুন।");
    return { ok: true };
  });

/** Admin "test connection": asks PayStation for a payment link with the saved credentials. */
export const testGatewayConnection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ mode: z.enum(["sandbox", "live"]) }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const ps = await import("./paystation.server");
    const config = ps.configFor(await ps.loadGatewaySettings(), data.mode);
    if (!config.merchantId || !config.password)
      return { ok: false, message: "Merchant ID / Password সেভ করা নেই।" };
    const origin = new URL(getRequest().url).origin;
    try {
      const url = await ps.initiatePayment(config, {
        invoice: newInvoiceNumber(),
        amount: 10,
        name: "Connection test",
        phone: "01700000000",
        email: "test@example.com",
        callbackUrl: `${origin}/`,
        items: "connection test",
        reference: "test",
      });
      return url
        ? {
            ok: true,
            message: "সংযোগ ঠিক আছে — PayStation পেমেন্ট লিংক তৈরি করেছে (কোনো টাকা কাটা হয়নি)।",
          }
        : { ok: false, message: "PayStation লিংক দেয়নি — Merchant ID / Password আবার দেখুন।" };
    } catch {
      return { ok: false, message: "PayStation-এ পৌঁছানো যায়নি। একটু পরে আবার চেষ্টা করুন।" };
    }
  });
