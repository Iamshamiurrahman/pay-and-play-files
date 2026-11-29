import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/new-password")({
  head: () => ({ meta: [{ title: "Set a new password | 5xtools" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="newPassword" />,
});
