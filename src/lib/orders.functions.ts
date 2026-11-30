import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const orderSchema = z.object({
  productId: z.string().uuid(),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(6).max(20),
  method: z.enum(["bkash", "nagad"]),
  trxId: z.string().trim().min(4).max(40),
});

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => orderSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: p } = await supabaseAdmin.from("products").select("id,name,price,active").eq("id", data.productId).maybeSingle();
    if (!p || !p.active) throw new Error("পণ্যটি পাওয়া যায়নি");
    const { data: o, error } = await supabaseAdmin
      .from("orders")
      .insert({ product_id: p.id, product_name: p.name, amount: p.price, customer_name: data.name, email: data.email.toLowerCase(), phone: data.phone, payment_method: data.method, trx_id: data.trxId })
      .select("id")
      .single();
    if (error) throw new Error("অর্ডার করা যায়নি");
    return { id: o.id };
  });

export const trackOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: z.string().trim().uuid(), email: z.string().trim().email() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: o, error } = await supabaseAdmin
      .from("orders")
      .select("id,product_name,amount,status,created_at,product_id,email,payment_method")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error('Could not load this order. Please try again.');
    if (!o || o.email !== data.email.toLowerCase()) return { found: false as const };
    let downloadUrl: string | null = null;
    if (o.status === "paid" && o.product_id) {
      const { data: p } = await supabaseAdmin.from("products").select("download_url").eq("id", o.product_id).maybeSingle();
      downloadUrl = p?.download_url ?? null;
    }
    return { found: true as const, order: { id: o.id, product_name: o.product_name, amount: o.amount, status: o.status, created_at: o.created_at, payment_method: o.payment_method }, downloadUrl };
  });

const cartOrderSchema = z.object({
  items: z.array(z.object({ slug: z.string().trim().min(1).max(60), quantity: z.number().int().min(1).max(20) })).min(1).max(20),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(6).max(20),
  method: z.enum(["bkash", "nagad"]),
  trxId: z.string().trim().min(4).max(40),
});

// Prices always come from the database, never from the browser.
export const createCartOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => cartOrderSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const slugs = data.items.map((i) => i.slug);
    const { data: rows } = await supabaseAdmin.from("products").select("id,slug,name,price,active").in("slug", slugs);
    const rowsToInsert = data.items.map((i) => {
      const p = rows?.find((r) => r.slug === i.slug && r.active);
      if (!p) throw new Error("A product in your cart is no longer available.");
      return {
        product_id: p.id,
        product_name: i.quantity > 1 ? `${p.name} × ${i.quantity}` : p.name,
        amount: Number(p.price) * i.quantity,
        customer_name: data.name, email: data.email.toLowerCase(), phone: data.phone,
        payment_method: data.method, trx_id: data.trxId,
      };
    });
    const { data: created, error } = await supabaseAdmin.from("orders").insert(rowsToInsert).select("id,amount");
    if (error || !created) throw new Error("Could not place the order. Please try again.");
    return { ids: created.map((o) => o.id), total: created.reduce((s, o) => s + Number(o.amount), 0) };
  });
