import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/account/orders")({
  head: () => ({ meta: [{ title: "My account orders | 5xtools" }, { name: "description", content: "View verified purchases and payment status for your 5xtools account." }, { property: "og:title", content: "My account orders | 5xtools" }, { property: "og:description", content: "Your verified 5xtools purchases and delivery status." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="orders" />,
});
