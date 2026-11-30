import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LayoutDashboard, Package, Tags, Image, ShoppingCart, Settings, LogOut, Store } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import logoAsset from "@/assets/logo-white.png.asset.json";

export const Route = createFileRoute("/_authenticated/pv-panel-bc4b658d-manage")({
  head: () => ({ meta: [{ title: "অ্যাডমিন ড্যাশবোর্ড | 5xtools" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.from("user_roles").select("role").eq("user_id", context.user.id).eq("role", "admin").maybeSingle();
    return { isAdmin: !!data };
  },
  component: AdminLayout,
});

const nav = [
  { to: "/pv-panel-bc4b658d-manage", label: "ড্যাশবোর্ড", icon: LayoutDashboard, exact: true },
  { to: "/pv-panel-bc4b658d-manage/orders", label: "অর্ডার", icon: ShoppingCart },
  { to: "/pv-panel-bc4b658d-manage/products", label: "পণ্য", icon: Package },
  { to: "/pv-panel-bc4b658d-manage/categories", label: "ক্যাটাগরি", icon: Tags },
  { to: "/pv-panel-bc4b658d-manage/banners", label: "ব্যানার", icon: Image },
  { to: "/pv-panel-bc4b658d-manage/settings", label: "সেটিংস", icon: Settings },
] as const;

function AdminLayout() {
  const { isAdmin, user } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  if (!isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div><h1 className="text-2xl font-bold">অনুমতি নেই</h1><p className="mt-2 text-muted-foreground">এই অ্যাকাউন্টটি অ্যাডমিন নয়।</p>
          <button onClick={signOut} className="mt-4 text-primary underline">লগআউট</button></div>
      </div>
    );
  }
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-card/50 p-4 md:flex">
        <p className="flex items-center gap-2 px-3 py-2 font-bold"><img src={logoAsset.url} alt="" className="h-6 w-6" /> Admin</p>
        <nav className="mt-4 flex flex-1 flex-col gap-1">
          {nav.map(({ to, label, icon: I, ...r }) => (
            <Link key={to} to={to} activeOptions={{ exact: "exact" in r }} activeProps={{ className: "bg-primary/15 text-primary" }} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground">
              <I className="h-4 w-4" />{label}
            </Link>
          ))}
        </nav>
        <Link to="/" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground"><Store className="h-4 w-4" />স্টোর দেখুন</Link>
        <button onClick={signOut} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground"><LogOut className="h-4 w-4" />লগআউট</button>
        <p className="truncate px-3 pt-2 text-xs text-muted-foreground">{user.email}</p>
      </aside>
      <div className="flex-1">
        <div className="flex gap-1 overflow-x-auto border-b border-border p-2 md:hidden">
          {nav.map(({ to, label }) => <Link key={to} to={to} activeOptions={{ exact: to === "/pv-panel-bc4b658d-manage" }} activeProps={{ className: "bg-primary/15 text-primary" }} className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm">{label}</Link>)}
        </div>
        <main className="mx-auto max-w-6xl p-6"><Outlet /></main>
      </div>
    </div>
  );
}
