import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { CMSProvider } from "@/admin-cms/store";
import { Feedback } from "@/admin-cms/Feedback";
import { AdminShell } from "@/admin-cms/Shell";
import "@/admin-cms/components/components.css";
import "@/admin-cms/cms.css";

export const Route = createFileRoute("/_authenticated/pv-panel-bc4b658d")({
  head: () => ({ meta: [{ title: "Admin | 5xtools" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.from("user_roles").select("role").eq("user_id", context.user.id).eq("role", "admin").maybeSingle();
    return { isAdmin: !!data };
  },
  component: AdminCmsLayout,
});

function AdminCmsLayout() {
  const { isAdmin } = Route.useRouteContext();
  if (!isAdmin) return <main style={{ padding: 48, textAlign: "center" }}><h1>Admin access only</h1><Link to="/">Back to store</Link></main>;
  return <CMSProvider><AdminShell><Outlet /></AdminShell><Feedback /></CMSProvider>;
}
