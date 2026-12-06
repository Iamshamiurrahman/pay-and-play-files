import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getMyOrders } from "@/lib/my-orders.functions";
import { Button } from '@/components/ui/button';
import { orderStatus } from '@/figma/order-display';

type Data = Awaited<ReturnType<typeof getMyOrders>>;

export function MyOrders() {
  const fetchOrders = useServerFn(getMyOrders);
  const navigate = useNavigate();
  const [state, setState] = useState<"loading" | "out" | "in">("loading");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    supabase.auth.getUser().then(async ({ data: u }) => {
      if (!alive) return;
      if (!u.user) return setState("out");
      setState("in");
      try { const d = await fetchOrders(); if (alive) { setData(d); setError(''); } } catch { if (alive) setError('Could not load your orders. Please try again.'); }
    });
    return () => { alive = false; };
  }, [fetchOrders, attempt]);
  async function signOut() { await supabase.auth.signOut(); navigate({ to: "/sign-in", replace: true }); }
  const wrap = "min-h-screen bg-[#F7F4EC] px-5 py-14 text-[#242521]";
  if (state === "loading") return <main className={wrap}><p className="mx-auto max-w-3xl text-[#71736a]">Loading your orders…</p></main>;
  if (state === "out") return (
    <main className={wrap}><div className="mx-auto max-w-xl rounded-3xl border border-[#DEDFD7] bg-white p-8 text-center">
      <h1 className="text-3xl font-medium tracking-tight">Sign in to see your orders</h1>
      <p className="mt-3 text-[#71736a]">Use the email you gave at checkout.</p>
      <Link to="/sign-in" className="mt-6 inline-block rounded-full bg-[var(--brand)] px-6 py-3 text-white">Sign in</Link>
    </div></main>
  );
  return (
    <main className={wrap}><div className="mx-auto max-w-3xl">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <div className="min-w-0"><p className="text-xs uppercase tracking-widest text-[var(--brand)]">My orders</p>
          <h1 className="mt-2 text-4xl font-medium tracking-tight">All your good finds.</h1>
          <p className="mt-2 truncate text-sm text-[#71736a]">{data?.email}</p></div>
        <Button variant="outline" onClick={signOut}>Sign out</Button>
      </div>
      <Button asChild variant="link" className="mt-4 px-0"><Link to="/account/settings">Account settings</Link></Button>
      {error ? <div role="alert" className="mt-8"><p className="text-destructive">{error}</p><Button variant="outline" className="mt-4" onClick={() => { setError(''); setAttempt(value => value + 1); }}>Try again</Button></div> : !data ? <p className="mt-8 text-[#71736a]">Loading…</p> : data.orders.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#DEDFD7] bg-white p-8 text-center">
          <p>No orders yet for this email.</p>
          <Link to="/shop" className="mt-4 inline-block rounded-full bg-[var(--brand)] px-6 py-3 text-white">Explore the store</Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">{data.orders.map((o) => (
          <li key={o.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-[#DEDFD7] bg-white p-5">
            <div className="min-w-0">
              <p className="truncate font-medium">{o.product_name}</p>
              <Link to="/orders/$id" params={{ id: o.id }} className="text-sm text-primary underline">View order</Link>
              <p className="mt-1 text-sm text-[#71736a]">৳{o.amount.toLocaleString("en-IN")} · {new Date(o.created_at).toLocaleDateString("en-GB")} · #{o.id.slice(0, 8)}</p>
              {o.accountDetails && <div className="mt-3 rounded-xl bg-[#F6F3EA] p-3"><pre className="whitespace-pre-wrap break-all font-sans text-sm">{o.accountDetails}</pre><button type="button" className="mt-2 text-sm text-[var(--brand)] underline" onClick={() => void navigator.clipboard?.writeText(o.accountDetails ?? "")}>Copy details</button></div>}
            </div>
            <div className="shrink-0 text-right">
              {o.downloadUrl ? <a href={o.downloadUrl} target="_blank" rel="noreferrer" className="rounded-full bg-[var(--brand)] px-4 py-2 text-sm text-white">Download</a>
                : <span className={`rounded-full px-3 py-1 text-xs ${o.status === "cancelled" ? "bg-[#f3e2dd] text-[#a33]" : "bg-[#EFEBDF] text-[#71736a]"}`}>{orderStatus(o)}</span>}
            </div>
          </li>))}</ul>
      )}
    </div></main>
  );
}
