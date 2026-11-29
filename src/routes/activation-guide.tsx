import { createFileRoute } from "@tanstack/react-router";
import ScenePage from "@/figma/ScenePage";

export const Route = createFileRoute("/activation-guide")({
  head: () => ({
    meta: [
      { title: "Activation guide | 5xtools" },
      { name: "description", content: "5xtools — premium AI, design and entertainment subscriptions in Taka." },
      { property: "og:title", content: "Activation guide | 5xtools" },
      { property: "og:description", content: "Premium subscriptions, delivered fast." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ScenePage frame="22:939" />,
});
