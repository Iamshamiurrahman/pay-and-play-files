import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/account/created")({
  head: () => ({ meta: [{ title: "Your account | 5xtools" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="created" />,
});
