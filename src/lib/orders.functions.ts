import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// The old single-product createOrder was removed: checkout uses createCartOrder or startGatewayPayment.

export const trackOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ id: z.string().trim().uuid(), email: z.string().trim().email() }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: o, error } = await supabaseAdmin
      .from("orders")
      .select("id,product_name,amount,status,created_at,product_id,email,payment_method")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error("Could not load this order. Please try again.");
    if (!o || o.email !== data.email.toLowerCase()) return { found: false as const };
    let downloadUrl: string | null = null;
    if (o.status === "paid" && o.product_id) {
      const { data: p } = await supabaseAdmin
        .from("products")
        .select("download_url")
        .eq("id", o.product_id)
        .maybeSingle();
      downloadUrl = p?.download_url ?? null;
    }
    let accountDetails: string | null = null;
    if (o.status === "paid") {
      const { readDeliveries } = await import("./admin-cms.server");
      accountDetails = (await readDeliveries(supabaseAdmin as any).catch(() => ({}) as Record<string, { current: string }>))[o.id]?.current ?? null;
    }
    return {
      found: true as const,
      order: {
        id: o.id,
        product_name: o.product_name,
        amount: o.amount,
        status: o.status,
        created_at: o.created_at,
        payment_method: o.payment_method,
      },
      downloadUrl,
      accountDetails,
    };
  });

const cartOrderSchema = z.object({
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
  method: z.enum(["bkash", "nagad"]),
  trxId: z
    .string()
    .trim()
    .min(4)
    .max(40)
    .regex(/^[A-Za-z0-9]+$/, "Transaction ID can only contain letters and numbers."),
});

// Prices always come from the database, never from the browser.
export const createCartOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => cartOrderSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { loadGatewaySettings, configFor } = await import("./paystation.server");
    const { gatewayReady } = await import("./paystation");
    const gateway = await loadGatewaySettings();
    if (gatewayReady(configFor(gateway))) {
      throw new Error("Please pay online through the secure payment page.");
    }
    const { data: settings } = await supabaseAdmin
      .from("site_settings")
      .select("bkash_number,nagad_number")
      .eq("id", 1)
      .maybeSingle();
    const number = data.method === "nagad" ? settings?.nagad_number : settings?.bkash_number;
    if (!number?.trim())
      throw new Error("This payment method is not available right now. Please contact support.");
    // One mobile-wallet transaction pays for one checkout only.
    const trxId = data.trxId.trim().toUpperCase();
    const { data: used } = await supabaseAdmin
      .from("orders")
      .select("id")
      .ilike("trx_id", trxId)
      .limit(1);
    if (used?.length)
      throw new Error("This transaction ID has already been used for another order.");
    const slugs = data.items.map((i) => i.slug);
    const { data: rows } = await supabaseAdmin
      .from("products")
      .select("id,slug,name,price,active")
      .in("slug", slugs);
    const rowsToInsert = data.items.map((i) => {
      const p = rows?.find((r) => r.slug === i.slug && r.active);
      if (!p) throw new Error("A product in your cart is no longer available.");
      return {
        product_id: p.id,
        product_name: i.quantity > 1 ? `${p.name} × ${i.quantity}` : p.name,
        amount: Number(p.price) * i.quantity,
        customer_name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone,
        payment_method: data.method,
        trx_id: trxId,
      };
    });
    const { data: created, error } = await supabaseAdmin
      .from("orders")
      .insert(rowsToInsert)
      .select("id,amount");
    if (error || !created) throw new Error("Could not place the order. Please try again.");
    return {
      ids: created.map((o) => o.id),
      total: created.reduce((s, o) => s + Number(o.amount), 0),
    };
  });
