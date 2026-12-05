import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Product page tabs: buyer reviews and FAQs. Reviews live in the private admin-cms bucket (reviews.json);
// only a buyer with a paid order for the product can post one, and only a display name leaves the server.
type Review = { id: string; slug: string; product: string; email: string; name: string; rating: number; text: string; createdAt: string };

const publicName = (name: string, email: string) => {
  const parts = (name || email.split("@")[0] || "Buyer").trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]!.charAt(0).toUpperCase()}.` : parts[0]!;
};

export const getProductInfo = createServerFn({ method: "GET" })
  .inputValidator(z.object({ slug: z.string().min(1).max(80), name: z.string().min(1).max(200) }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { readDoc, readRecords } = await import("./admin-cms.server");
    const [reviews, faqRows, products] = await Promise.all([
      readDoc<Review[]>(supabaseAdmin, "reviews", []).catch(() => [] as Review[]),
      readRecords(supabaseAdmin, "faqs").catch(() => []),
      supabaseAdmin.from("products").select("name").then((r) => (r.data ?? []).map((p) => p.name.toLowerCase())),
    ]);
    const mine = reviews
      .filter((r) => r.slug === data.slug)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => ({ id: r.id, name: r.name, rating: r.rating, text: r.text, createdAt: r.createdAt }));
    const product = data.name.toLowerCase();
    // A FAQ shows on this product when its "Shown on" names this product, or names no product at all.
    const faqs = faqRows
      .filter((r) => (r.cells[4] ?? "Published") === "Published")
      .filter((r) => {
        const shown = (r.cells[2] ?? "").toLowerCase();
        if (shown.includes(product)) return true;
        return !products.some((p) => p && shown.includes(p));
      })
      .sort((a, b) => Number(a.cells[3] ?? 0) - Number(b.cells[3] ?? 0))
      .map((r) => ({ question: r.cells[0] ?? "", answer: String(r.data?.["Answer"] ?? "") }))
      .filter((f) => f.question && f.answer);
    return { reviews: mine, faqs };
  });

export const submitReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      slug: z.string().min(1).max(80),
      rating: z.number().int().min(1).max(5),
      text: z.string().trim().min(10, "Write at least a short sentence.").max(1000),
    }),
  )
  .handler(async ({ data, context }) => {
    const email = String((context as any).claims?.email ?? "").toLowerCase();
    if (!email) throw new Error("Sign in with the email you ordered with to write a review.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { readDoc, writeDoc } = await import("./admin-cms.server");
    const { data: product } = await supabaseAdmin.from("products").select("id,name").eq("slug", data.slug).maybeSingle();
    if (!product) throw new Error("Product not found.");
    const { data: orders } = await supabaseAdmin
      .from("orders")
      .select("customer_name,product_name,product_id")
      .eq("email", email)
      .eq("status", "paid")
      .limit(200);
    const bought = (orders ?? []).find((o) => o.product_id === product.id || o.product_name?.startsWith(product.name));
    if (!bought) throw new Error("Only buyers of this product can review it. Sign in with the email you ordered with.");
    const reviews = await readDoc<Review[]>(supabaseAdmin, "reviews", []);
    const others = reviews.filter((r) => !(r.slug === data.slug && r.email === email));
    const review: Review = {
      id: crypto.randomUUID(),
      slug: data.slug,
      product: product.name,
      email,
      name: publicName(bought.customer_name ?? "", email),
      rating: data.rating,
      text: data.text,
      createdAt: new Date().toISOString(),
    };
    await writeDoc(supabaseAdmin, "reviews", [review, ...others].slice(0, 5000));
    return { ok: true, replaced: others.length !== reviews.length };
  });
