import { createFileRoute } from "@tanstack/react-router";
import { MyOrders } from "@/account/MyOrders";

export const Route = createFileRoute("/account/orders")({
  head: () => ({ meta: [{ title: "My orders | 5xtools" }, { name: "robots", content: "noindex" }] }),
  component: () => <MyOrders />,
});
