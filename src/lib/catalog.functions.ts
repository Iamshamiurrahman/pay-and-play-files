import { createServerFn } from "@tanstack/react-start";
import { gatewayReady } from "./paystation";

// Public catalog: only safe columns (never download_url, never gateway credentials).
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { loadGatewaySettings, configFor } = await import("./paystation.server");
  const { readStock } = await import("./admin-cms.server");
  const [{ data: products, error }, { data: settings }, gateway, stock] = await Promise.all([
    supabaseAdmin.from("products").select("slug,name,tagline,description,price,old_price,featured,image_url,active").order("sort"),
    supabaseAdmin
      .from("site_settings")
      .select("bkash_number,nagad_number,whatsapp")
      .eq("id", 1)
      .maybeSingle(),
    loadGatewaySettings(),
    // Only a count per product leaves the server, never the account details themselves.
    readStock(supabaseAdmin).catch(() => null),
  ]);
  const available = new Map<string, number>(), sold = new Map<string, number>();
  for (const item of stock ?? []) {
    if (item.state === "Available") available.set(item.product, (available.get(item.product) ?? 0) + 1);
    if (item.state === "Assigned") sold.set(item.product, (sold.get(item.product) ?? 0) + 1);
  }
  if (error) throw new Error("Could not load the catalog.");
  const gatewayEnabled = gatewayReady(configFor(gateway));
  return {
    products: (products ?? []).map((p) => ({
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      description: p.description ?? "",
      // null when stock could not be read, so the page does not claim "out of stock" by mistake.
      available: stock ? (available.get(p.name) ?? 0) : null,
      sold: stock ? (sold.get(p.name) ?? 0) : null,
      price: Number(p.price),
      old_price: p.old_price == null ? null : Number(p.old_price),
      featured: !!p.featured,
      image_url: p.image_url ?? null,
      active: p.active,
    })),
    settings: {
      bkash_number: settings?.bkash_number ?? "",
      nagad_number: settings?.nagad_number ?? "",
      whatsapp: settings?.whatsapp ?? "",
      gateway_enabled: gatewayEnabled,
      // Checkout is PayStation-only; when it is off or missing credentials, checkout shows payment unavailable.
      gateway_test: gatewayEnabled && gateway.mode === "sandbox",
    },
  };
});
