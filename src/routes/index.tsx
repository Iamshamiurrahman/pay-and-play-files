import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { bannersQuery, categoriesQuery, productsQuery, settingsQuery, taka } from "@/lib/queries";
import { SiteHeader, SiteFooter } from "@/components/store/site-header";
import { ProductCard } from "@/components/store/product-card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "5xtools — A little upgrade. A lot more you." },
      { name: "description", content: "প্রিমিয়াম সফটওয়্যার, স্ক্রিপ্ট ও টেমপ্লেট কিনুন — পেমেন্ট যাচাইয়ের পরই নিরাপদ ডাউনলোড।" },
      { property: "og:title", content: "5xtools — ডিজিটাল প্রোডাক্ট স্টোর" },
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

const faqs = [
  ["পেমেন্টের পর কতক্ষণে পণ্য পাব?", "bKash/Nagad-এ পেমেন্ট যাচাই হলেই অর্ডার ট্র্যাক পেজ থেকে ডাউনলোড লিংক পাবেন — সাধারণত কয়েক মিনিটের মধ্যে।"],
  ["কিভাবে পেমেন্ট করব?", "পণ্যের পেজে নম্বরে টাকা পাঠিয়ে ট্রানজ্যাকশন আইডি দিয়ে অর্ডার করুন।"],
  ["ডাউনলোড লিংক হারিয়ে গেলে?", "অর্ডার আইডি আর ইমেইল দিয়ে অর্ডার ট্র্যাক পেজে যেকোনো সময় আবার পাবেন।"],
  ["সাহায্য লাগলে কোথায় যোগাযোগ করব?", "নিচের WhatsApp লিংকে মেসেজ দিন — আমরা দ্রুত উত্তর দিই।"],
];

function Index() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: cats } = useSuspenseQuery(categoriesQuery);
  const { data: banners } = useSuspenseQuery(bannersQuery);
  const [tab, setTab] = useState<string | null>(null);
  const active = products.filter((p) => p.active);
  const shown = active.filter((p) => !tab || p.category_id === tab).slice(0, 4);
  const hero = active.find((p) => p.featured) ?? active[0];
  const promos = banners.filter((b) => b.active).slice(0, 2);
  const catName = (id: string | null) => cats.find((c) => c.id === id)?.name;
  const tabCls = (on: boolean) => `rounded-full border px-4 py-1.5 text-sm transition ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/40"}`;
  const eyebrow = "text-xs font-semibold uppercase tracking-wider text-primary";
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-12 pt-16 lg:grid-cols-2">
          <div>
            <p className={eyebrow}>প্রিমিয়াম ডিজিটাল টুলস</p>
            <h1 className="mt-4 text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl">A little upgrade.<br />A lot more you.</h1>
            <p className="mt-5 max-w-md text-muted-foreground">সফটওয়্যার, স্ক্রিপ্ট আর প্রিমিয়াম সাবস্ক্রিপশন — সহজ দামে, পেমেন্ট যাচাইয়ের পরই নিরাপদ ডেলিভারি।</p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link to="/shop" search={{ c: undefined, q: undefined }} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">শপ দেখুন <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/track" className="text-sm font-semibold underline-offset-4 hover:underline">অর্ডার ট্র্যাক →</Link>
            </div>
          </div>
          <div className="relative aspect-[5/4] overflow-hidden rounded-3xl bg-peach">
            {hero && (
              <Link to="/products/$slug" params={{ slug: hero.slug }} className="absolute left-1/2 top-1/2 w-64 -translate-x-1/2 -translate-y-1/2 rotate-[-4deg] rounded-2xl bg-card p-5 shadow-glow transition hover:rotate-0">
                <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-sage">
                  {hero.image_url ? <img src={hero.image_url} alt={hero.name} className="h-full w-full object-cover" /> : <span className="text-3xl font-bold text-ink">{hero.name.slice(0, 2).toUpperCase()}</span>}
                </div>
                <p className="mt-4 text-lg font-bold leading-tight">{hero.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{taka(hero.price)}</p>
              </Link>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3 border-y border-border py-6 text-sm font-semibold text-muted-foreground">
            {active.slice(0, 6).map((p) => <span key={p.id}>{p.name}</span>)}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16">
          <div className="flex items-end justify-between gap-4">
            <div><p className={eyebrow}>ক্যাটাগরি</p><h2 className="mt-2 text-3xl font-bold tracking-tight">Find your kind of upgrade.</h2></div>
            <Link to="/shop" search={{ c: undefined, q: undefined }} className="shrink-0 text-sm font-semibold hover:underline">সব দেখুন →</Link>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" onClick={() => setTab(null)} className={tabCls(tab === null)}>সব</button>
            {cats.map((c) => <button type="button" key={c.id} onClick={() => setTab(c.id)} className={tabCls(tab === c.id)}>{c.icon} {c.name}</button>)}
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((p) => <ProductCard key={p.id} p={p} category={catName(p.category_id)} />)}
          </div>
          {shown.length === 0 && <p className="mt-10 text-center text-muted-foreground">এই ক্যাটাগরিতে এখনো পণ্য নেই।</p>}
        </section>

        {promos.length > 0 && (
          <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-16 md:grid-cols-2">
            {promos.map((b, k) => (
              <a key={b.id} href={b.link ?? "/shop"} className={`relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-3xl p-8 ${k === 0 ? "bg-lilac" : "bg-sage"}`}>
                {b.image_url && <img src={b.image_url} alt="" loading="lazy" className="absolute right-6 top-6 h-28 w-28 rounded-2xl object-cover" />}
                <h3 className="max-w-xs text-3xl font-bold leading-tight tracking-tight">{b.title}</h3>
                {b.subtitle && <p className="mt-2 max-w-sm text-sm text-foreground/70">{b.subtitle}</p>}
                <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-semibold">এখনই দেখুন <ArrowRight className="h-4 w-4" /></span>
              </a>
            ))}
          </section>
        )}

        <section className="border-y border-border bg-secondary">
          <div className="mx-auto max-w-7xl px-5 py-16">
            <p className={eyebrow}>কিভাবে কাজ করে</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">From discovery to done.</h2>
            <div className="mt-10 grid gap-10 sm:grid-cols-3">
              {[["পছন্দের পণ্য বেছে নিন", "শপ থেকে যে টুল দরকার সেটি খুঁজে নিন।"], ["bKash/Nagad-এ পেমেন্ট", "টাকা পাঠিয়ে ট্রানজ্যাকশন আইডি দিন।"], ["ডাউনলোড করুন", "যাচাইয়ের পর অর্ডার ট্র্যাক থেকে ডাউনলোড।"]].map(([t, d], k) => (
                <div key={t} className="border-t border-foreground/20 pt-5">
                  <span className="text-3xl font-semibold text-primary">0{k + 1}</span>
                  <p className="mt-3 font-semibold">{t}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className={eyebrow}>প্রশ্ন ও উত্তর</p>
            <h2 className="mt-2 text-4xl font-bold leading-tight tracking-tight">Good questions.<br />Clear answers.</h2>
            <Link to="/track" className="mt-5 inline-block text-sm font-semibold hover:underline">অর্ডার ট্র্যাক করুন →</Link>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {faqs.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{q}<Plus className="h-4 w-4 shrink-0 transition group-open:rotate-45" /></summary>
                <p className="mt-3 text-sm text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bg-ink text-ink-foreground">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-14 sm:flex-row sm:items-center">
            <h2 className="text-3xl font-bold tracking-tight">Let's find your next great tool.</h2>
            <Link to="/shop" search={{ c: undefined, q: undefined }} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">শপ দেখুন <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
