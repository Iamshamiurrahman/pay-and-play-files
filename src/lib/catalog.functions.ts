import { createServerFn } from "@tanstack/react-start";

// Public catalog: only safe columns (never download_url).
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [{ data: products }, { data: settings }] = await Promise.all([
    supabaseAdmin.from("products").select("slug,name,tagline,price,active").order("sort"),
    supabaseAdmin.from("site_settings").select("bkash_number,nagad_number,whatsapp").eq("id", 1).maybeSingle(),
  ]);
  return {
    products: (products ?? []).map((p) => ({ slug: p.slug, name: p.name, tagline: p.tagline, price: Number(p.price), active: p.active })),
    settings: settings ?? { bkash_number: "", nagad_number: "", whatsapp: "" },
  };
});
