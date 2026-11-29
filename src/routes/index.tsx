import { createFileRoute } from "@tanstack/react-router";
import ScenePage from "@/figma/ScenePage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "A little upgrade. A lot more you. | 5xtools" },
      { name: "description", content: "5xtools — premium AI, design and entertainment subscriptions in Taka." },
      { property: "og:title", content: "A little upgrade. A lot more you. | 5xtools" },
      { property: "og:description", content: "Premium subscriptions, delivered fast." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ScenePage frame="3:318" />,
});
