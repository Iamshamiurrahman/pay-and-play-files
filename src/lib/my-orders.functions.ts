import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Orders belong to the signed-in user's verified email; download links only for paid orders.
export const getMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email = String((context as any).claims?.email ?? "").toLowerCase();
    if (!email) return { email: "", orders: [] };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("orders")
      .select("id,product_name,amount,status,created_at,product_id,payment_method")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error('Could not load your orders. Please try again.');
    const paidIds = (rows ?? []).flatMap((o) => o.status === "paid" && o.product_id ? [o.product_id] : []);
    const { data: prods } = paidIds.length
      ? await supabaseAdmin.from("products").select("id,download_url").in("id", paidIds)
      : { data: [] as { id: string; download_url: string | null }[] };
    // Accounts delivered from the admin CMS (stock/manual delivery) for paid orders only.
    const deliveries = paidIds.length || (rows ?? []).some((o) => o.status === "paid")
      ? await import("./admin-cms.server").then((m) => m.readDeliveries(supabaseAdmin as any)).catch(() => ({}) as Record<string, { current: string }>)
      : ({} as Record<string, { current: string }>);
    return {
      email,
      orders: (rows ?? []).map((o) => ({
        id: o.id, product_name: o.product_name, amount: Number(o.amount), status: o.status,
        created_at: o.created_at, payment_method: o.payment_method,
        downloadUrl: o.status === "paid" ? prods?.find((p) => p.id === o.product_id)?.download_url ?? null : null,
        accountDetails: o.status === "paid" ? deliveries[o.id]?.current ?? null : null,
      })),
    };
  });
