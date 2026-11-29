import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/account/")({
  head: () => ({ meta: [{ title: "My account | 5xtools" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="overview" />,
});
