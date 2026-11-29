import { createFileRoute } from "@tanstack/react-router";
import MobileScenePage from "@/figma/mobile/MobileScenePage";

export const Route = createFileRoute("/menu")({
  head: () => ({ meta: [{ title: "Menu | 5xtools" }, { name: "description", content: "5xtools navigation menu." }, { property: "og:title", content: "Menu | 5xtools" }, { property: "og:description", content: "Browse 5xtools." }] }),
  component: () => <MobileScenePage frame="31:991" />,
});
