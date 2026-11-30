import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/new-password")({
  head: () => ({ meta: [{ title: "Set a new password | 5xtools" }, { name: "description", content: "Set a new 5xtools password using your verified recovery link." }, { property: "og:title", content: "Set a new password | 5xtools" }, { property: "og:description", content: "Secure password recovery for your 5xtools account." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="newPassword" />,
});
