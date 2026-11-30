import { createFileRoute } from "@tanstack/react-router";
import { OrderPage as RealOrderPage } from "@/figma/OrderPage";

export const Route = createFileRoute("/orders/$id")({
  head: () => ({ meta: [{ title: "Order details | 5xtools" }, { name: "description", content: "Your 5xtools order details." }, { property: "og:title", content: "Order details | 5xtools" }, { property: "og:description", content: "Your 5xtools order." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: OrderPage,
});

function OrderPage() {
  const { id } = Route.useParams();
  return <RealOrderPage id={id} />;
}
