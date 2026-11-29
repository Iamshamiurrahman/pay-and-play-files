import { createFileRoute } from "@tanstack/react-router";
import ScenePage from "@/figma/ScenePage";

export const Route = createFileRoute("/checkout/payment/bkash")({
  head: () => ({
    meta: [
      { title: "Pay with bKash | 5xtools" },
      { name: "description", content: "5xtools — premium AI, design and entertainment subscriptions in Taka." },
      { property: "og:title", content: "Pay with bKash | 5xtools" },
      { property: "og:description", content: "Premium subscriptions, delivered fast." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ScenePage frame="63:1696" />,
});
