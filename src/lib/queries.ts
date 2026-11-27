import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Product = Tables<"products">;
export type Category = Tables<"categories">;
export type Banner = Tables<"banners">;
export type Settings = Tables<"site_settings">;
export type Order = Tables<"orders">;

export const taka = (n: number) => `৳${Number(n).toLocaleString("en-IN")}`;

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: async () => {
    const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (error) throw error;
    return data;
  },
});
export const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: async () => {
    const { data, error } = await supabase.from("categories").select("*").order("sort");
    if (error) throw error;
    return data;
  },
});
export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("products")
      .select("id,name,slug,tagline,price,old_price,category_id,image_url,version,file_size,featured,active,sort,features,description,created_at")
      .order("sort");
    if (error) throw error;
    return data as Omit<Product, "download_url">[];
  },
});
export const bannersQuery = queryOptions({
  queryKey: ["banners"],
  queryFn: async () => {
    const { data, error } = await supabase.from("banners").select("*").order("sort");
    if (error) throw error;
    return data;
  },
});
export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id,name,slug,tagline,price,old_price,category_id,image_url,version,file_size,featured,features,description")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
