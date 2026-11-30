import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "অ্যাডমিন লগইন | 5xtools" },
      { name: "description", content: "5xtools অ্যাডমিন প্যানেলে লগইন করুন।" },
      { property: "og:title", content: "অ্যাডমিন লগইন | 5xtools" },
      { property: "og:description", content: "অ্যাডমিন প্যানেল লগইন।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return void toast.error("ইমেইল বা পাসওয়ার্ড ভুল");
      navigate({ to: "/pv-panel-bc4b658d" });
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      setBusy(false);
      if (error) return void toast.error(error.message);
      toast.success("ইমেইলে পাঠানো লিংকে ক্লিক করে অ্যাকাউন্ট কনফার্ম করুন");
      setMode("in");
    }
  }
  return (
    <div className="grid min-h-screen place-items-center bg-hero px-5">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl border border-border bg-card/90 p-8 backdrop-blur">
        <h1 className="text-2xl font-bold">{mode === "in" ? "অ্যাডমিন লগইন" : "অ্যাকাউন্ট খুলুন"}</h1>
        <div><Label htmlFor="email">ইমেইল</Label><Input id="email" name="email" type="email" required /></div>
        <div><Label htmlFor="password">পাসওয়ার্ড</Label><Input id="password" name="password" type="password" minLength={6} required /></div>
        <Button className="w-full" disabled={busy}>{mode === "in" ? "লগইন" : "সাইন আপ"}</Button>
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="w-full text-center text-sm text-muted-foreground hover:text-primary">
          {mode === "in" ? "নতুন? অ্যাকাউন্ট খুলুন" : "আগে থেকে অ্যাকাউন্ট আছে? লগইন"}
        </button>
      </form>
    </div>
  );
}
