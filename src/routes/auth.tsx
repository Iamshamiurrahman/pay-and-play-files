import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "অ্যাকাউন্ট লগইন | 5xtools" },
      { name: "description", content: "আপনার 5xtools অ্যাকাউন্টে লগইন করুন।" },
      { property: "og:title", content: "অ্যাকাউন্ট লগইন | 5xtools" },
      { property: "og:description", content: "5xtools অ্যাকাউন্টে লগইন।" },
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
  const [showPassword, setShowPassword] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  const [resendWait, setResendWait] = useState(0);
  const [verificationMessage, setVerificationMessage] = useState("");
  useEffect(() => {
    if (resendWait <= 0) return;
    const timer = window.setTimeout(() => setResendWait(value => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendWait]);
  async function resendVerification() {
    if (!verificationEmail || busy || resendWait > 0) return;
    setBusy(true);
    const { error } = await supabase.auth.resend({ type: "signup", email: verificationEmail, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (error) {
      setVerificationMessage("লিংক পাঠানো যায়নি। একটু পরে আবার চেষ্টা করুন।");
      return;
    }
    setResendWait(60);
    setVerificationMessage("নতুন লিংকের অনুরোধ পাঠানো হয়েছে। Inbox ও Spam দেখুন।");
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim().toLowerCase();
    const password = String(f.get("password"));
    setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) {
        if (error.code === "email_not_confirmed") {
          setVerificationEmail(email);
          setVerificationMessage("লগইনের আগে ইমেইলের লিংকে ক্লিক করে অ্যাকাউন্ট যাচাই করুন। Inbox ও Spam দেখুন।");
          return;
        }
        return void toast.error("ইমেইল বা পাসওয়ার্ড ভুল");
      }
      navigate({ to: "/account/orders", replace: true });
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
      setBusy(false);
      if (error) return void toast.error(error.message);
      setVerificationEmail(email);
      setVerificationMessage("যাচাইয়ের ইমেইলের অনুরোধ পাঠানো হয়েছে। Inbox বা Spam-এর লিংকে ক্লিক করুন।");
      setResendWait(60);
      setMode("in");
    }
  }
  return (
    <div className="flex min-h-screen flex-col bg-background px-5 py-6 sm:px-10">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <a href="/" className="text-2xl font-bold text-foreground">5xtools<span className="text-primary">.</span></a>
        <Button asChild variant="ghost" className="text-muted-foreground"><a href="/"><ArrowLeft /> দোকানে ফিরুন</a></Button>
      </header>
      <main className="flex flex-1 items-center justify-center py-12">
        <form onSubmit={submit} className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-glow sm:p-10">
          <div className="mb-7 flex size-12 items-center justify-center rounded-lg bg-sage text-ink"><LockKeyhole size={24} /></div>
          <h1 className="text-3xl font-bold leading-tight text-foreground">{mode === "in" ? "অ্যাকাউন্ট লগইন" : "অ্যাকাউন্ট খুলুন"}</h1>
          <p className="mb-8 mt-3 text-sm leading-relaxed text-muted-foreground">{mode === "in" ? "আপনার অ্যাকাউন্টে ফিরে আসুন।" : "ইমেইল ও পাসওয়ার্ড দিয়ে শুরু করুন।"}</p>
          {verificationEmail && <div className="mb-6 rounded-md border border-border bg-background p-4" role="status">
            <p className="text-sm leading-relaxed">{verificationMessage}</p>
            <p className="mt-2 break-all text-sm font-medium">{verificationEmail}</p>
            <Button type="button" variant="link" className="mt-2 h-auto whitespace-normal px-0 text-left" disabled={busy || resendWait > 0} onClick={resendVerification}>{resendWait > 0 ? `${resendWait} সেকেন্ড পরে আবার পাঠান` : "যাচাইয়ের লিংক আবার পাঠান"}</Button>
          </div>}
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">ইমেইল</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" className="h-12 rounded-md bg-background pl-11 text-base shadow-none" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">পাসওয়ার্ড</Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "in" ? "current-password" : "new-password"} minLength={6} placeholder="পাসওয়ার্ড লিখুন" className="h-12 rounded-md bg-background pl-11 pr-12 text-base shadow-none" required />
                <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 size-10 -translate-y-1/2 text-muted-foreground" aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"} title={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff /> : <Eye />}</Button>
              </div>
            </div>
            <Button type="submit" className="h-12 w-full justify-between rounded-md px-5 text-base" disabled={busy}><span>{busy ? "অপেক্ষা করুন…" : mode === "in" ? "লগইন" : "সাইন আপ"}</span>{busy ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <ArrowRight />}</Button>
          </div>
          <div className="mt-7 border-t border-border pt-5 text-center">
            <p className="text-sm text-muted-foreground">{mode === "in" ? "নতুন অ্যাকাউন্ট দরকার?" : "আগে থেকে অ্যাকাউন্ট আছে?"}</p>
            <Button type="button" variant="link" className="mt-1" disabled={busy} onClick={() => { setMode(mode === "in" ? "up" : "in"); setShowPassword(false); }}>{mode === "in" ? "অ্যাকাউন্ট খুলুন" : "লগইন করুন"}</Button>
          </div>
        </form>
      </main>
      <footer className="flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4" /> 5xtools · অ্যাকাউন্ট অ্যাক্সেস</footer>
    </div>
  );
}
