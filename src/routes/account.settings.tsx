import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/account/settings")({
  head: () => ({ meta: [{ title: "Account settings | 5xtools" }, { name: "description", content: "Manage your private 5xtools profile and contact details." }, { property: "og:title", content: "Account settings | 5xtools" }, { property: "og:description", content: "Your private profile and contact details." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="settings" />,
});
