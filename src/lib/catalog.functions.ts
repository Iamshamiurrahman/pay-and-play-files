import { createServerFn } from "@tanstack/react-start";
import { gatewayReady } from "./paystation";

// Public catalog: only safe columns (never download_url, never gateway credentials).
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { loadGatewaySettings, configFor } = await import("./paystation.server");
  const [{ data: products, error }, { data: settings }, gateway] = await Promise.all([
    supabaseAdmin.from("products").select("slug,name,tagline,price,active").order("sort"),
    supabaseAdmin
      .from("site_settings")
      .select("bkash_number,nagad_number,whatsapp")
      .eq("id", 1)
      .maybeSingle(),
    loadGatewaySettings(),
  ]);
  if (error) throw new Error("Could not load the catalog.");
  const gatewayEnabled = gatewayReady(configFor(gateway));
  return {
    products: (products ?? []).map((p) => ({
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      price: Number(p.price),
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
