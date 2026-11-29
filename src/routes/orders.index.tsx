import { createFileRoute } from "@tanstack/react-router";
import { OrderHistory } from "@/figma/Helpers";

export const Route = createFileRoute("/orders/")({
  head: () => ({ meta: [{ title: "My orders | 5xtools" }, { name: "description", content: "Your 5xtools purchases." }, { property: "og:title", content: "My orders | 5xtools" }, { property: "og:description", content: "Your purchases." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: OrderHistory,
});
