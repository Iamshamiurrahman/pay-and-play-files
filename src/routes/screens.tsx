import { createFileRoute } from "@tanstack/react-router";
import { ScreenIndex } from "@/figma/Helpers";

export const Route = createFileRoute("/screens")({
  head: () => ({ meta: [{ title: "All screens | 5xtools" }, { name: "description", content: "Every 5xtools shopping screen." }, { property: "og:title", content: "All screens | 5xtools" }, { property: "og:description", content: "Screen index." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: ScreenIndex,
});
