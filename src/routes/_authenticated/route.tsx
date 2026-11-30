import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { signInDestination } from '@/admin-cms/auth-navigation';

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: signInDestination(location.pathname), replace: true });
    return { user: data.user };
  },
  component: () => <Outlet />,
});
