import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/account/ScenePage";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset password | 5xtools" }, { name: "description", content: "Request a secure password reset email for your 5xtools account." }, { property: "og:title", content: "Reset password | 5xtools" }, { property: "og:description", content: "Recover access to your 5xtools account by email." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <AccountPage kind="reset" />,
});
