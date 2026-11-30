import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/_authenticated/pv-panel-bc4b658d/")({
  beforeLoad: () => { throw redirect({ to: "/pv-panel-bc4b658d/$slug", params: { slug: "overview" } }); },
});
