import { createFileRoute } from "@tanstack/react-router";
import { OrderPage } from "@/figma/OrderPage";

export const Route = createFileRoute("/order/received")({
  head: () => ({
    meta: [
      { title: "Order received | 5xtools" },
      { name: "description", content: "Check your submitted 5xtools order and payment verification status." },
      { property: "og:title", content: "Order received | 5xtools" },
      { property: "og:description", content: "Your submitted order and payment status at 5xtools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderPage,
});
