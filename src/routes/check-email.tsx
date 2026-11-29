import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/check-email")({
  head: () => ({ meta: [{ title: "Check your email | 5xtools" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="checkEmail" />,
});
