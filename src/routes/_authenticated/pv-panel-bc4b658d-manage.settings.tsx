import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { settingsQuery } from "@/lib/queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PaymentGatewaySettings } from "@/components/admin/PaymentGatewaySettings";

export const Route = createFileRoute("/_authenticated/pv-panel-bc4b658d-manage/settings")({ component: SettingsPage });

const fields = [
  { k: "site_name", l: "সাইটের নাম" },
  { k: "announcement", l: "উপরের ঘোষণা বার" },
  { k: "bkash_number", l: "bKash নম্বর (PayStation বন্ধ থাকলে ক্রেতা এখানে Send Money করবে)" },
  { k: "nagad_number", l: "Nagad নম্বর (PayStation বন্ধ থাকলে ক্রেতা এখানে Send Money করবে)" },
  { k: "whatsapp", l: "WhatsApp নম্বর (৮৮০ সহ)" },
  { k: "footer_text", l: "ফুটারের লেখা" },
] as const;

function SettingsPage() {
  const qc = useQueryClient();
  const { data: s, isLoading } = useQuery(settingsQuery);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fields.map(({ k }) => [k, String(f.get(k) ?? "") || null]));
    const { error } = await supabase.from("site_settings").update({ ...payload, site_name: payload["site_name"] ?? "5xtools" }).eq("id", 1);
    if (error) return void toast.error(error.message);
    toast.success("সেভ হয়েছে");
    qc.invalidateQueries({ queryKey: ["settings"] });
  }
  if (isLoading) return <p className="text-muted-foreground">লোড হচ্ছে...</p>;
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">সাইট সেটিংস</h1>
      <form onSubmit={save} className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-6">
        {fields.map(({ k, l }) => (
          <div key={k}><Label htmlFor={k}>{l}</Label><Input id={k} name={k} defaultValue={s?.[k] ?? ""} /></div>
        ))}
        <Button type="submit">সেভ করুন</Button>
      </form>
      <PaymentGatewaySettings />
    </div>
  );
}
