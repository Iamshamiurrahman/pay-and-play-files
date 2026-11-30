import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { taka } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/pv-panel-bc4b658d-manage/")({ component: Dashboard });

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const [o, p] = await Promise.all([
        supabase.from("orders").select("id,product_name,amount,status,customer_name,created_at").order("created_at", { ascending: false }).limit(500),
        supabase.from("products").select("id", { count: "exact", head: true }),
      ]);
      return { orders: o.data ?? [], products: p.count ?? 0 };
    },
  });
  const orders = data?.orders ?? [];
  const paid = orders.filter((o) => o.status === "paid");
  const cards = [
    { l: "মোট আয়", v: taka(paid.reduce((s, o) => s + Number(o.amount), 0)) },
    { l: "মোট অর্ডার", v: orders.length },
    { l: "পেন্ডিং অর্ডার", v: orders.filter((o) => o.status === "pending").length },
    { l: "মোট পণ্য", v: data?.products ?? 0 },
  ];
  return (
    <div>
      <h1 className="text-2xl font-bold">ড্যাশবোর্ড</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => <div key={c.l} className="rounded-2xl border border-border bg-card p-5"><p className="text-sm text-muted-foreground">{c.l}</p><p className="mt-2 text-2xl font-bold">{c.v}</p></div>)}
      </div>
      <div className="mt-8 flex items-center justify-between"><h2 className="font-semibold">সাম্প্রতিক অর্ডার</h2><Link to="/pv-panel-bc4b658d-manage/orders" className="text-sm text-primary">সব দেখুন →</Link></div>
      <div className="mt-3 divide-y divide-border rounded-2xl border border-border">
        {orders.slice(0, 6).map((o) => (
          <div key={o.id} className="flex justify-between p-4 text-sm"><span>{o.customer_name} · {o.product_name}</span><span className="text-muted-foreground">{taka(o.amount)} · {o.status}</span></div>
        ))}
        {orders.length === 0 && <p className="p-4 text-sm text-muted-foreground">এখনো কোনো অর্ডার নেই।</p>}
      </div>
    </div>
  );
}
