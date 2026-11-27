import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { getProduct } from "@/lib/products";
import { Header } from "../index";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.product.name} — CodeVault` : "CodeVault";
    const d = loaderData?.product.tagline ?? "";
    return { meta: [
      { title: t }, { name: "description", content: d },
      { property: "og:title", content: t }, { property: "og:description", content: d },
      { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary" },
    ] };
  },
  component: ProductPage,
});

function ProductPage() {
  const { product: p } = Route.useLoaderData();
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-16">
        <Link to="/" className="font-mono text-sm text-muted-foreground hover:text-primary">← সব পণ্য</Link>
        <p className="mt-8 font-mono text-sm text-primary">{p.category} · v{p.version} · {p.size}</p>
        <h1 className="mt-2 text-4xl font-bold">{p.name}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{p.tagline}</p>
        <ul className="mt-8 space-y-2">
          {p.features.map((f) => <li key={f} className="font-mono text-sm">✓ {f}</li>)}
        </ul>
        <div className="mt-10 flex items-center gap-6 rounded-lg border border-border bg-card p-6">
          <span className="font-mono text-3xl text-primary">${p.price}</span>
          <Button size="lg" onClick={() => toast("পেমেন্ট শীঘ্রই চালু হবে")}>এখনই কিনুন</Button>
          <span className="text-sm text-muted-foreground">পেমেন্টের পর নিরাপদ ডাউনলোড লিংক পাবেন</span>
        </div>
      </main>
    </div>
  );
}
