import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/account/")({
  head: () => ({ meta: [{ title: "My account | 5xtools" }, { name: "description", content: "Your verified 5xtools purchases and account access." }, { property: "og:title", content: "My account | 5xtools" }, { property: "og:description", content: "View your real purchases and delivery status." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="overview" />,
});
