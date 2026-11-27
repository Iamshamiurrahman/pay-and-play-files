import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowRight, Zap, ShieldCheck, Download, MousePointerClick, CreditCard, CheckCircle2 } from "lucide-react";
import { bannersQuery, categoriesQuery, productsQuery, settingsQuery } from "@/lib/queries";
import { SiteHeader, SiteFooter } from "@/components/store/site-header";
import { ProductCard } from "@/components/store/product-card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CodeVault — সফটওয়্যার, স্ক্রিপ্ট ও টেমপ্লেট স্টোর" },
      { name: "description", content: "প্রিমিয়াম সফটওয়্যার, স্ক্রিপ্ট ও টেমপ্লেট কিনুন — পেমেন্ট যাচাইয়ের পরই নিরাপদ ডাউনলোড।" },
      { property: "og:title", content: "CodeVault — ডিজিটাল প্রোডাক্ট স্টোর" },
      { property: "og:description", content: "সেরা দামে সফটওয়্যার ও স্ক্রিপ্ট, দ্রুত ডেলিভারি।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(productsQuery),
      queryClient.ensureQueryData(categoriesQuery),
      queryClient.ensureQueryData(bannersQuery),
      queryClient.ensureQueryData(settingsQuery),
    ]),
  component: Index,
});

function BannerSlider() {
  const { data } = useSuspenseQuery(bannersQuery);
  const banners = data.filter((b) => b.active);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % banners.length), 5000);
    return () => clearInterval(t);
  }, [banners.length]);
  if (!banners.length) return null;
  return (
    <div className="relative overflow-hidden rounded-3xl border border-border">
      <div className="flex transition-transform duration-700" style={{ transform: `translateX(-${i * 100}%)` }}>
        {banners.map((b) => (
          <a key={b.id} href={b.link ?? "/shop"} className="relative block min-w-full">
            <div className="relative aspect-[21/8] min-h-[220px] bg-hero">
              {b.image_url && <img src={b.image_url} alt={b.title} className="absolute inset-0 h-full w-full object-cover opacity-70" />}
              <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent" />
              <div className="relative flex h-full flex-col justify-center p-8 sm:p-14">
                <h2 className="max-w-xl text-3xl font-bold sm:text-5xl">{b.title}</h2>
                {b.subtitle && <p className="mt-3 max-w-md text-muted-foreground">{b.subtitle}</p>}
                <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">এখনই দেখুন <ArrowRight className="h-4 w-4" /></span>
              </div>
            </div>
          </a>
        ))}
      </div>
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {banners.map((b, k) => (
            <button key={b.id} aria-label={`স্লাইড ${k + 1}`} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? "w-8 bg-primary" : "w-3 bg-foreground/30"}`} />
          ))}
        </div>
      )}
    </div>
  );
}

function Index() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: cats } = useSuspenseQuery(categoriesQuery);
  const active = products.filter((p) => p.active);
  const featured = active.filter((p) => p.featured);
  const catName = (id: string | null) => cats.find((c) => c.id === id)?.name;
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5">
        <section className="pt-8"><BannerSlider /></section>

        <section className="grid grid-cols-3 gap-3 py-8">
          {[{ i: Zap, t: "দ্রুত ডেলিভারি", d: "পেমেন্ট যাচাইয়ের পরই" }, { i: ShieldCheck, t: "নিরাপদ পেমেন্ট", d: "bKash / Nagad" }, { i: Download, t: "লাইফটাইম ডাউনলোড", d: "অর্ডার ট্র্যাক থেকে" }].map(({ i: I, t, d }) => (
            <div key={t} className="flex items-center gap-3 rounded-2xl border border-border bg-card/60 p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-primary"><I className="h-5 w-5" /></span>
              <div><p className="text-sm font-semibold">{t}</p><p className="hidden text-xs text-muted-foreground sm:block">{d}</p></div>
            </div>
          ))}
        </section>

        <section className="py-10">
          <h2 className="text-2xl font-bold">জনপ্রিয় ক্যাটাগরি</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {cats.map((c) => (
              <Link key={c.id} to="/shop" search={{ c: c.slug, q: undefined }} className="group rounded-2xl border border-border bg-card p-6 transition hover:border-primary/60 hover:shadow-glow">
                <span className="text-3xl">{c.icon}</span>
                <p className="mt-4 font-semibold group-hover:text-primary">{c.name}</p>
                <p className="text-xs text-muted-foreground">{active.filter((p) => p.category_id === c.id).length} টি পণ্য</p>
              </Link>
            ))}
          </div>
        </section>

        {featured.length > 0 && (
          <section className="py-10">
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-bold">ফিচার্ড পণ্য</h2>
              <Link to="/shop" search={{ c: undefined, q: undefined }} className="text-sm text-primary hover:underline">সব দেখুন →</Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((p) => <ProductCard key={p.id} p={p} category={catName(p.category_id)} />)}
            </div>
          </section>
        )}

        <section className="py-10">
          <h2 className="text-2xl font-bold">নতুন পণ্য</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {active.slice(0, 8).map((p) => <ProductCard key={p.id} p={p} category={catName(p.category_id)} />)}
          </div>
        </section>

        <section className="py-10">
          <div className="rounded-3xl border border-border bg-hero p-8 sm:p-12">
            <p className="font-mono text-xs uppercase tracking-widest text-primary">কিভাবে অর্ডার করবেন</p>
            <h2 className="mt-2 text-3xl font-bold">৩ ধাপে আপনার পণ্য</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[{ i: MousePointerClick, t: "পণ্য বেছে নিন" }, { i: CreditCard, t: "bKash/Nagad-এ পেমেন্ট করুন" }, { i: CheckCircle2, t: "যাচাইয়ের পর ডাউনলোড" }].map(({ i: I, t }, k) => (
                <div key={t} className="rounded-2xl bg-background/60 p-5 backdrop-blur">
                  <span className="font-mono text-xs text-muted-foreground">0{k + 1}</span>
                  <I className="mt-3 h-6 w-6 text-primary" />
                  <p className="mt-3 font-semibold">{t}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
