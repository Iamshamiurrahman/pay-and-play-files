import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/sign-in")({
  head: () => ({ meta: [{ title: "Sign in | 5xtools" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="signin" />,
});
