import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

import { Toaster } from "@/components/ui/sonner";
import appCss from "../styles.css?url";
import figmaCss from "../figma/figma.css?url";
import { StoreProvider } from "../figma/store";
import { BRAND_BOOT_SCRIPT } from "../figma/brand";
import { SupportWidget } from "../figma/SupportWidget";
import { Feedback } from "../figma/Helpers";
import { PayDialog } from "../figma/PayDialog";
import { StoreProvider as AccountStoreProvider } from "../account/store";
import { Feedback as AccountFeedback } from "../account/Helpers";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { NotFoundView } from "../not-found/ScenePage";
import notFoundCss from "../not-found/not-found.css?url";
import { HelpProvider } from "../help/store";
import { HelpFeedback } from "../help/Helpers";
import helpCss from "../help/help.css?url";

function NotFoundComponent() {
  return <NotFoundView />;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: matches.some(match => match._notFound || match.status === 'notFound') ? "Page not found | 5xtools" : "5xtools" },
      { name: "description", content: matches.some(match => match._notFound || match.status === 'notFound') ? "A small detour. Return home or explore the 5xtools store." : "Software & script store with secure downloads" },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: matches.some(match => match._notFound || match.status === 'notFound') ? "Page not found | 5xtools" : "5xtools" },
      { property: "og:description", content: matches.some(match => match._notFound || match.status === 'notFound') ? "Return home or explore digital essentials at 5xtools." : "Software & script store with secure downloads" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "stylesheet", href: figmaCss },
      { rel: "stylesheet", href: notFoundCss },
      { rel: "stylesheet", href: helpCss },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Inter:wght@400;500;600;700&family=Hind+Siliguri:wght@400;600;700&display=swap" },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
        {/* Brand colour before first paint (admin colour, or a ?brand= test colour). */}
        <script dangerouslySetInnerHTML={{ __html: BRAND_BOOT_SCRIPT }} />
        <HeadContent />
        <meta name="robots" content="noindex, nofollow" />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        sessionStorage.setItem('5xtools-password-recovery', 'true');
        void router.navigate({ to: '/new-password' });
        return;
      }
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
      else sessionStorage.removeItem('5xtools-password-recovery');
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <StoreProvider>
        <AccountStoreProvider>
          <HelpProvider>
            <Outlet />
            <Feedback />
            <SupportWidget />
            <PayDialog />
            <AccountFeedback />
            <HelpFeedback />
          </HelpProvider>
        </AccountStoreProvider>
      </StoreProvider>
      <Toaster />
    </QueryClientProvider>
  );
}
