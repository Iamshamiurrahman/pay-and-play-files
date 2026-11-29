import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset password | 5xtools" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="reset" />,
});
