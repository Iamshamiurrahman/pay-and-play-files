import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download } from "lucide-react";
import { trackOrder } from "@/lib/orders.functions";
import { taka } from "@/lib/queries";
import { SiteHeader, SiteFooter } from "@/components/store/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/track")({
  validateSearch: (s: Record<string, unknown>): { id?: string } => (typeof s["id"] === "string" ? { id: s["id"] } : {}),
  head: () => ({
    meta: [
      { title: "অর্ডার ট্র্যাক ও ডাউনলোড | CodeVault" },
      { name: "description", content: "অর্ডার আইডি ও ইমেইল দিয়ে অর্ডারের অবস্থা দেখুন ও ডাউনলোড করুন।" },
      { property: "og:title", content: "অর্ডার ট্র্যাক | CodeVault" },
      { property: "og:description", content: "আপনার অর্ডার ও ডাউনলোড।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Track,
});

const statusText: Record<string, string> = { pending: "যাচাই চলছে", paid: "পেমেন্ট সম্পন্ন", cancelled: "বাতিল" };

function Track() {
  const { id } = Route.useSearch();
  const [res, setRes] = useState<Awaited<ReturnType<typeof trackOrder>> | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try { setRes(await trackOrder({ data: { id: String(f.get("id")), email: String(f.get("email")) } })); }
    catch { setRes({ found: false }); }
    finally { setBusy(false); }
  }
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-lg px-5 py-16">
        <h1 className="text-3xl font-bold">অর্ডার ট্র্যাক</h1>
        <p className="mt-2 text-muted-foreground">পেমেন্ট যাচাই হলে এখান থেকেই ডাউনলোড করতে পারবেন।</p>
        <form onSubmit={submit} className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6">
          <div><Label htmlFor="id">অর্ডার আইডি</Label><Input id="id" name="id" defaultValue={id} required /></div>
          <div><Label htmlFor="email">ইমেইল</Label><Input id="email" name="email" type="email" required /></div>
          <Button className="w-full" disabled={busy}>{busy ? "খোঁজা হচ্ছে..." : "খুঁজুন"}</Button>
        </form>
        {res && !res.found && <p className="mt-6 text-center text-destructive">অর্ডার পাওয়া যায়নি।</p>}
        {res?.found && (
          <div className="mt-6 rounded-2xl border border-border bg-card p-6">
            <p className="font-semibold">{res.order.product_name}</p>
            <p className="text-sm text-muted-foreground">{taka(res.order.amount)} · {statusText[res.order.status] ?? res.order.status}</p>
            {res.downloadUrl ? (
              <Button asChild className="mt-4 w-full"><a href={res.downloadUrl} target="_blank" rel="noreferrer"><Download className="h-4 w-4" />ডাউনলোড করুন</a></Button>
            ) : res.order.status === "paid" ? <p className="mt-4 text-sm text-muted-foreground">ডাউনলোড লিংক শীঘ্রই যোগ হবে।</p> : null}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
