import { createFileRoute, Link } from "@tanstack/react-router";
import { ScenePage } from "@/admin-cms/ScenePage";
import { screens } from "@/admin-cms/config";

export const Route = createFileRoute("/_authenticated/pv-panel-bc4b658d/$slug")({ component: AdminScreen });

function AdminScreen() {
  const { slug } = Route.useParams();
  const screen = screens.find((s) => s.slug === slug);
  if (!screen) return <main className="cms-index"><h1>Admin page not found.</h1><Link to="/pv-panel-bc4b658d/$slug" params={{ slug: "overview" }}>Go to overview</Link></main>;
  return <ScenePage screen={screen} />;
}
