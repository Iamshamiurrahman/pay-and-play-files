import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/account/settings")({
  head: () => ({ meta: [{ title: "Account settings | 5xtools" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="settings" />,
});
