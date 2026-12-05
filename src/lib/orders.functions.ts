import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Checkout pays only through PayStation (startGatewayPayment); manual Send Money checkout was removed.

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
