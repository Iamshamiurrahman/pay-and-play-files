import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ScenePage } from "@/admin-cms/ScenePage";
import { screens } from "@/admin-cms/config";
import { isLegacyAdminAuthScreen } from "@/admin-cms/auth-navigation";

export const Route = createFileRoute("/_authenticated/pv-panel-bc4b658d/$slug")({
  beforeLoad: ({ params }) => {
    if (isLegacyAdminAuthScreen(params.slug)) {
      throw redirect({ to: '/pv-panel-bc4b658d/$slug', params: { slug: 'overview' }, replace: true });
    }
  },
  head: ({ params }) => {
    const title = `${screens.find(s => s.slug === params.slug)?.label || 'Admin'} | 5xtools`;
    const description = 'Private 5xtools store management workspace.';
    return { meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] };
  },
  component: AdminScreen,
});

function AdminScreen() {
  const { slug } = Route.useParams();
  const screen = screens.find((s) => s.slug === slug);
  if (!screen) return <main className="cms-index"><h1>Admin page not found.</h1><Link to="/pv-panel-bc4b658d/$slug" params={{ slug: "overview" }}>Go to overview</Link></main>;
  return <ScenePage screen={screen} />;
}
