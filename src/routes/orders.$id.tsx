import { createFileRoute } from "@tanstack/react-router";
import ScenePage from "@/figma/ScenePage";

const frames: Record<string, string> = { "TL-1048": "19:1477", "TL-1049": "27:1644", "TL-1050": "27:1690" };

export const Route = createFileRoute("/orders/$id")({
  head: () => ({ meta: [{ title: "Order details | 5xtools" }, { name: "description", content: "Your 5xtools order details." }, { property: "og:title", content: "Order details | 5xtools" }, { property: "og:description", content: "Your 5xtools order." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: OrderPage,
});

function OrderPage() {
  const { id } = Route.useParams();
  return <ScenePage frame={frames[id] ?? "19:1477"} />;
}
