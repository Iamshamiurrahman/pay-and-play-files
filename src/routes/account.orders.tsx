import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/account/orders")({
  head: () => ({ meta: [{ title: "My orders | 5xtools" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="orders" />,
});
