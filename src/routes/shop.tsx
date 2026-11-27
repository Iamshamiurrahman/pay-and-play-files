import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { categoriesQuery, productsQuery, settingsQuery } from "@/lib/queries";
import { SiteHeader, SiteFooter } from "@/components/store/site-header";
import { ProductCard } from "@/components/store/product-card";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): { c: string | undefined; q: string | undefined } => ({
    c: typeof s["c"] === "string" ? s["c"] : undefined,
    q: typeof s["q"] === "string" ? s["q"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "শপ — সব সফটওয়্যার ও স্ক্রিপ্ট | CodeVault" },
      { name: "description", content: "সব ডিজিটাল পণ্য — সফটওয়্যার, স্ক্রিপ্ট, টেমপ্লেট ও প্লাগইন খুঁজুন।" },
      { property: "og:title", content: "শপ | CodeVault" },
      { property: "og:description", content: "সব ডিজিটাল পণ্য এক জায়গায়।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(productsQuery), queryClient.ensureQueryData(categoriesQuery), queryClient.ensureQueryData(settingsQuery)]),
  component: Shop,
});

function Shop() {
  const { c, q } = Route.useSearch();
  const navigate = useNavigate({ from: "/shop" });
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: cats } = useSuspenseQuery(categoriesQuery);
  const cat = cats.find((x) => x.slug === c);
  const list = products.filter((p) => p.active && (!cat || p.category_id === cat.id) && (!q || `${p.name} ${p.tagline}`.toLowerCase().includes(q.toLowerCase())));
  const pill = "rounded-full border px-4 py-1.5 text-sm transition";
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-10">
        <h1 className="text-4xl font-bold">{cat?.name ?? "সব পণ্য"}</h1>
        <div className="relative mt-6 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="h-11 rounded-full pl-9" placeholder="পণ্য খুঁজুন..." defaultValue={q} onChange={(e) => navigate({ search: (s) => ({ ...s, q: e.target.value || undefined }), replace: true })} />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/shop" search={{ c: undefined, q }} className={`${pill} ${!cat ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>সব</Link>
          {cats.map((x) => (
            <Link key={x.id} to="/shop" search={{ c: x.slug, q }} className={`${pill} ${cat?.id === x.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>{x.icon} {x.name}</Link>
          ))}
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => <ProductCard key={p.id} p={p} category={cats.find((x) => x.id === p.category_id)?.name} />)}
        </div>
        {list.length === 0 && <p className="mt-16 text-center text-muted-foreground">কোনো পণ্য পাওয়া যায়নি।</p>}
      </main>
      <SiteFooter />
    </div>
  );
}
