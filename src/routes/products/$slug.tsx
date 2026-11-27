import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Check, ShieldCheck, Zap } from "lucide-react";
import { productQuery, settingsQuery, taka } from "@/lib/queries";
import { createOrder } from "@/lib/orders.functions";
import { SiteHeader, SiteFooter } from "@/components/store/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params, context: { queryClient } }) => {
    const [product] = await Promise.all([queryClient.ensureQueryData(productQuery(params.slug)), queryClient.ensureQueryData(settingsQuery)]);
    if (!product) throw notFound();
    return { name: product.name, tagline: product.tagline, image: product.image_url };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.name} — CodeVault` : "পণ্য — CodeVault";
    const d = loaderData?.tagline ?? "ডিজিটাল পণ্য";
    const img = loaderData?.image?.startsWith("https://") ? loaderData.image : undefined;
    return {
      meta: [
        { title: t }, { name: "description", content: d },
        { property: "og:title", content: t }, { property: "og:description", content: d },
        { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary_large_image" },
        ...(img ? [{ property: "og:image", content: img }, { name: "twitter:image", content: img }] : []),
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: p } = useSuspenseQuery(productQuery(slug));
  const { data: s } = useSuspenseQuery(settingsQuery);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState<"bkash" | "nagad">("bkash");
  if (!p) return null;
  const off = p.old_price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const r = await createOrder({ data: { productId: p!.id, name: String(f.get("name")), email: String(f.get("email")), phone: String(f.get("phone")), method, trxId: String(f.get("trx")) } });
      setDone(r.id);
    } catch {
      toast.error("তথ্যগুলো ঠিকভাবে দিন");
    } finally {
      setBusy(false);
    }
  }

  const number = method === "bkash" ? s?.bkash_number : s?.nagad_number;
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-10">
        <Link to="/shop" search={{ c: undefined, q: undefined }} className="text-sm text-muted-foreground hover:text-primary">← শপে ফিরুন</Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-secondary to-accent">
            {p.image_url ? <img src={p.image_url} alt={p.name} className="aspect-[4/3] w-full object-cover" /> : <div className="grid aspect-[4/3] place-items-center font-mono text-6xl font-bold text-primary/80">{p.name.slice(0, 2).toUpperCase()}</div>}
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-primary">{[p.version && `v${p.version}`, p.file_size].filter(Boolean).join(" · ")}</p>
            <h1 className="mt-2 text-4xl font-bold">{p.name}</h1>
            <p className="mt-3 text-lg text-muted-foreground">{p.tagline}</p>
            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-4xl font-bold text-primary">{taka(p.price)}</span>
              {off > 0 && <><span className="text-lg text-muted-foreground line-through">{taka(p.old_price!)}</span><span className="rounded-full bg-primary/15 px-2 py-0.5 text-sm text-primary">-{off}%</span></>}
            </div>
            <Button size="lg" className="mt-6 h-12 w-full rounded-full text-base sm:w-auto sm:px-10" onClick={() => { setDone(null); setOpen(true); }}>এখনই কিনুন</Button>
            <div className="mt-6 flex gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><Zap className="h-4 w-4 text-primary" />দ্রুত ডেলিভারি</span>
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" />নিরাপদ ডাউনলোড</span>
            </div>
            {p.features.length > 0 && (
              <ul className="mt-8 space-y-2 rounded-2xl border border-border bg-card p-5">
                {p.features.map((f) => <li key={f} className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-primary" />{f}</li>)}
              </ul>
            )}
            {p.description && <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{p.description}</p>}
          </div>
        </div>
      </main>
      <SiteFooter />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{done ? "অর্ডার সম্পন্ন!" : `অর্ডার: ${p.name}`}</DialogTitle></DialogHeader>
          {done ? (
            <div className="space-y-3 text-sm">
              <p>আপনার পেমেন্ট যাচাই হলে ডাউনলোড লিংক পাবেন।</p>
              <p className="rounded-lg bg-secondary p-3 font-mono text-xs break-all">অর্ডার আইডি: {done}</p>
              <p className="text-muted-foreground">এই আইডি ও ইমেইল দিয়ে "অর্ডার ট্র্যাক" পেজ থেকে ডাউনলোড করুন।</p>
              <Button asChild className="w-full"><Link to="/track" search={{ id: done }}>অর্ডার ট্র্যাক করুন</Link></Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {(["bkash", "nagad"] as const).map((m) => (
                  <button type="button" key={m} onClick={() => setMethod(m)} className={`rounded-xl border p-3 text-sm font-semibold ${method === m ? "border-primary bg-primary/10 text-primary" : "border-border"}`}>{m === "bkash" ? "bKash" : "Nagad"}</button>
                ))}
              </div>
              <p className="rounded-lg bg-secondary p-3 text-sm">{taka(p.price)} সেন্ড মানি করুন: <b className="font-mono">{number ?? "—"}</b>, তারপর ট্রানজেকশন আইডি দিন।</p>
              <div><Label htmlFor="name">নাম</Label><Input id="name" name="name" required /></div>
              <div><Label htmlFor="email">ইমেইল</Label><Input id="email" name="email" type="email" required /></div>
              <div><Label htmlFor="phone">ফোন</Label><Input id="phone" name="phone" required /></div>
              <div><Label htmlFor="trx">ট্রানজেকশন আইডি</Label><Input id="trx" name="trx" required /></div>
              <Button type="submit" className="w-full" disabled={busy}>{busy ? "পাঠানো হচ্ছে..." : "অর্ডার কনফার্ম করুন"}</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
