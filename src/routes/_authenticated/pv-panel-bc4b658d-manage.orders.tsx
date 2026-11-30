import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { taka } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/pv-panel-bc4b658d-manage/orders")({ component: Orders });

const statuses = [{ v: "pending", l: "পেন্ডিং" }, { v: "paid", l: "পেইড" }, { v: "cancelled", l: "বাতিল" }];

function Orders() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return void toast.error(error.message);
    toast.success("আপডেট হয়েছে");
    qc.invalidateQueries({ queryKey: ["admin"] });
  }
  return (
    <div>
      <h1 className="text-2xl font-bold">অর্ডার</h1>
      <p className="mt-1 text-sm text-muted-foreground">ট্রানজেকশন আইডি মিলিয়ে "পেইড" করলে ক্রেতা ডাউনলোড করতে পারবে।</p>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-left text-muted-foreground"><tr>{["তারিখ", "ক্রেতা", "পণ্য", "টাকা", "পেমেন্ট", "অবস্থা"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {data.map((o) => (
              <tr key={o.id} className="border-t border-border align-top">
                <td className="p-3 whitespace-nowrap">{new Date(o.created_at).toLocaleDateString("bn-BD")}</td>
                <td className="p-3">{o.customer_name}<div className="text-xs text-muted-foreground">{o.email}<br />{o.phone}</div></td>
                <td className="p-3">{o.product_name}</td>
                <td className="p-3">{taka(o.amount)}</td>
                <td className="p-3 uppercase">{o.payment_method}<div className="font-mono text-xs text-muted-foreground">{o.trx_id}</div></td>
                <td className="p-3">
                  <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} className="h-8 rounded-md border border-input bg-background px-2">
                    {statuses.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {data.length === 0 && <tr><td colSpan={6} className="p-4 text-muted-foreground">এখনো কোনো অর্ডার নেই।</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
