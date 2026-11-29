import { createFileRoute } from "@tanstack/react-router";
import ScenePage from "@/figma/ScenePage";

export const Route = createFileRoute("/order/received")({
  head: () => ({
    meta: [
      { title: "Order received | 5xtools" },
      { name: "description", content: "5xtools — premium AI, design and entertainment subscriptions in Taka." },
      { property: "og:title", content: "Order received | 5xtools" },
      { property: "og:description", content: "Premium subscriptions, delivered fast." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ScenePage frame="5:1140" />,
});
