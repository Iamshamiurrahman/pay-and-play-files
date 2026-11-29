import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/verify-code")({
  head: () => ({ meta: [{ title: "Verify sign-in code | 5xtools" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="verify" />,
});
