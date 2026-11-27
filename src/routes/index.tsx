import { createFileRoute, Link } from "@tanstack/react-router";
import { products } from "@/lib/products";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CodeVault — সফটওয়্যার ও স্ক্রিপ্ট স্টোর" },
      { name: "description", content: "সফটওয়্যার, স্ক্রিপ্ট ও টেমপ্লেট কিনুন — পেমেন্টের পরই নিরাপদ ডাউনলোড।" },
      { property: "og:title", content: "CodeVault — সফটওয়্যার ও স্ক্রিপ্ট স্টোর" },
      { property: "og:description", content: "পেমেন্টের পরই নিরাপদ ডাউনলোড।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

export function Header() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="font-mono text-lg font-bold text-primary">&gt;_ CodeVault</Link>
        <span className="font-mono text-xs text-muted-foreground">secure digital downloads</span>
      </div>
    </header>
  );
}

function Index() {
  return (
    <div className="min-h-screen">
      <Header />
      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="font-mono text-sm text-primary">$ install --trusted</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-bold leading-tight">সফটওয়্যার ও স্ক্রিপ্ট কিনুন, পেমেন্টের পরই ডাউনলোড করুন।</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">প্রতিটি কেনাকাটার জন্য আলাদা, সময়-সীমিত নিরাপদ ডাউনলোড লিংক। লিংক শেয়ার করলেও অন্য কেউ ব্যবহার করতে পারবে না।</p>
      </section>
      <section className="mx-auto grid max-w-6xl gap-5 px-6 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <Link key={p.slug} to="/products/$slug" params={{ slug: p.slug }}
            className="group rounded-lg border border-border bg-card p-6 transition hover:border-primary">
            <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
              <span>{p.category}</span><span>v{p.version}</span>
            </div>
            <h2 className="mt-6 text-xl font-semibold group-hover:text-primary">{p.name}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{p.tagline}</p>
            <p className="mt-6 font-mono text-2xl text-primary">${p.price}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
