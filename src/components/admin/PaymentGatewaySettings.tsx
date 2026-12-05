import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  getGatewayAdminSettings,
  saveGatewayAdminSettings,
  testGatewayConnection,
} from "@/lib/payment.functions";
import { customerMessage } from "@/lib/paystation";

type Mode = "sandbox" | "live";
type Form = {
  enabled: boolean;
  mode: Mode;
  sandbox_merchant_id: string;
  live_merchant_id: string;
  sandbox_password: string;
  live_password: string;
  pay_with_charge: boolean;
};

const empty: Form = {
  enabled: false,
  mode: "sandbox",
  sandbox_merchant_id: "",
  live_merchant_id: "",
  sandbox_password: "",
  live_password: "",
  pay_with_charge: false,
};

// PayStation settings, following the official plugin layout: Sandbox & Live credentials,
// active environment, who pays the charge, and an on/off switch.
export function PaymentGatewaySettings() {
  const qc = useQueryClient();
  const load = useServerFn(getGatewayAdminSettings);
  const save = useServerFn(saveGatewayAdminSettings);
  const test = useServerFn(testGatewayConnection);
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "payment-gateway"],
    queryFn: () => load(),
  });
  const [form, setForm] = useState<Form>(empty);
  const [busy, setBusy] = useState<"" | "save" | "test">("");
  const [origin, setOrigin] = useState("");

  useEffect(() => setOrigin(window.location.origin), []);
  useEffect(() => {
    if (data) setForm({ ...empty, ...data, sandbox_password: "", live_password: "" });
  }, [data]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy("save");
    try {
      await save({ data: form });
      toast.success("পেমেন্ট সেটিংস সেভ হয়েছে");
      await qc.invalidateQueries({ queryKey: ["admin", "payment-gateway"] });
    } catch (err) {
      toast.error(customerMessage(err, "সেভ করা যায়নি।"));
    } finally {
      setBusy("");
    }
  }

  async function onTest(mode: Mode) {
    setBusy("test");
    try {
      const r = await test({ data: { mode } });
      if (r.ok) toast.success(r.message);
      else toast.error(r.message);
    } catch (err) {
      toast.error(customerMessage(err, "পরীক্ষা করা যায়নি।"));
    } finally {
      setBusy("");
    }
  }

  if (isLoading) return <p className="text-muted-foreground">পেমেন্ট সেটিংস লোড হচ্ছে...</p>;
  if (error)
    return (
      <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-sm">
        পেমেন্ট সেটিংস লোড করা যায়নি। Database-এ <code>payment_gateway_settings</code> টেবিল তৈরি
        হয়েছে কিনা দেখুন।
      </div>
    );

  const hint = (mode: Mode) =>
    mode === "live" ? data?.live_password_hint : data?.sandbox_password_hint;
  const creds = (mode: Mode, title: string) => (
    <fieldset className="space-y-3 rounded-xl border border-border p-4">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      <div>
        <Label htmlFor={`${mode}_merchant_id`}>Merchant ID</Label>
        <Input
          id={`${mode}_merchant_id`}
          autoComplete="off"
          value={form[`${mode}_merchant_id`]}
          onChange={(e) => set(`${mode}_merchant_id`, e.target.value)}
          placeholder="যেমন 104-1653730183"
        />
      </div>
      <div>
        <Label htmlFor={`${mode}_password`}>Password</Label>
        <Input
          id={`${mode}_password`}
          type="password"
          autoComplete="new-password"
          value={form[`${mode}_password`]}
          onChange={(e) => set(`${mode}_password`, e.target.value)}
          placeholder={
            hint(mode)
              ? `সেভ করা আছে (${hint(mode)}) — বদলাতে চাইলে নতুনটা লিখুন`
              : "PayStation থেকে পাওয়া Password"
          }
        />
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={!!busy}
        onClick={() => onTest(mode)}
      >
        {busy === "test" ? "পরীক্ষা হচ্ছে..." : "সংযোগ পরীক্ষা করুন"}
      </Button>
      <p className="text-xs text-muted-foreground">
        পরীক্ষার আগে সেভ করুন। পরীক্ষা শুধু একটা পেমেন্ট লিংক তৈরি করে, কোনো টাকা কাটে না।
      </p>
    </fieldset>
  );

  return (
    <form onSubmit={onSave} className="mt-8 space-y-5 rounded-2xl border border-border bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">PayStation পেমেন্ট গেটওয়ে</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            চালু থাকলে ক্রেতা PayStation-এর পেজে bKash, Nagad, Rocket, Upay বা কার্ডে পে করবে, আর
            পেমেন্ট সফল হলে অর্ডার নিজে থেকেই "পেইড" হবে। বন্ধ থাকলে আগের মতো ক্রেতা হাতে Send Money
            করে Transaction ID দেবে।
          </p>
        </div>
        <Switch
          checked={form.enabled}
          onCheckedChange={(v) => set("enabled", v)}
          aria-label="PayStation চালু/বন্ধ"
        />
      </div>

      <div>
        <Label>চলতি পরিবেশ (Active environment)</Label>
        <RadioGroup
          value={form.mode}
          onValueChange={(v) => set("mode", v as Mode)}
          className="mt-2 flex gap-6"
        >
          <label className="flex items-center gap-2 text-sm">
            <RadioGroupItem value="sandbox" />
            Sandbox (টেস্ট)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <RadioGroupItem value="live" />
            Live (আসল টাকা)
          </label>
        </RadioGroup>
        {form.enabled && form.mode === "sandbox" && (
          <p className="mt-2 rounded-lg bg-amber-100 px-3 py-2 text-xs text-amber-900">
            Sandbox চালু থাকলে সাইটের ক্রেতারা টেস্ট পেমেন্ট পেজ দেখবে। টেস্ট পেমেন্টের অর্ডার
            "test_paid" হয়, ডেলিভারি পায় না। পরীক্ষা শেষে Live-এ বদলান।
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {creds("sandbox", "Sandbox credentials")}
        {creds("live", "Live credentials")}
      </div>

      <div>
        <Label>PayStation-এর চার্জ কে দেবে?</Label>
        <RadioGroup
          value={form.pay_with_charge ? "1" : "0"}
          onValueChange={(v) => set("pay_with_charge", v === "1")}
          className="mt-2 flex flex-wrap gap-6"
        >
          <label className="flex items-center gap-2 text-sm">
            <RadioGroupItem value="0" />
            আমি (Pay without charge)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <RadioGroupItem value="1" />
            ক্রেতা (Pay with charge)
          </label>
        </RadioGroup>
      </div>

      <div className="space-y-1 rounded-xl bg-secondary/50 p-4 text-xs">
        <p className="font-semibold">
          PayStation-কে এই IPN URL দিন (তারা আপনার merchant account-এ বসিয়ে দেবে):
        </p>
        <code className="block break-all">{origin}/api/paystation/ipn</code>
        <p className="pt-2 text-muted-foreground">
          ক্রেতা পেমেন্ট শেষে ফিরে আসবে: <code>{origin}/payment/paystation/…</code> (এটা কোড নিজেই
          পাঠায়)।
        </p>
      </div>

      <Button type="submit" disabled={!!busy}>
        {busy === "save" ? "সেভ হচ্ছে..." : "সেভ করুন"}
      </Button>
    </form>
  );
}
