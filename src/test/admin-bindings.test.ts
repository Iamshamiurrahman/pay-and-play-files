import { describe, expect, it } from "vitest";
import { bindings, current } from "@/admin-cms/bindings";
import { orderStatus, orderSceneText } from "@/figma/order-display";

const order = {
  id: "abcdef12-3456-7890-abcd-ef1234567890",
  customer_name: "Real Buyer",
  email: "buyer@real.test",
  phone: "01811111111",
  product_name: "Netflix",
  amount: 450,
  status: "paid",
  payment_method: "nagad",
  gateway_method: null,
  trx_id: "TRX9",
  payment_invoice: null,
  created_at: "2026-12-01T10:00:00Z",
  paid_at: "2026-12-01T10:05:00Z",
};
const snap = {
  orders: [order],
  products: [],
  stock: [],
  deliveries: {},
  datasets: {},
  stats: { products: 4, availableStock: 2, awaitingDelivery: 1, refundsOpen: 0, openTickets: 3, weeks: [] },
};

describe("admin design bindings", () => {
  it("replaces the design's sample order with the selected real order", () => {
    const b = bindings(13, snap, { orders: order.id });
    const apply = (t: string) => b.exact[t] ?? b.pairs.reduce((v, [a, r]) => v.split(a).join(r), t);
    expect(apply("TL-1049 / ChatGPT Plus")).toBe("#ABCDEF12 / Netflix");
    expect(apply("29 November 2026 · Nadia K. · nadia@example.com")).toContain("Real Buyer · buyer@real.test");
    expect(apply("bKash")).toBe("Nagad");
    expect(apply("Awaiting assignment")).toBe("Awaiting assignment");
    expect(b.counts["Support"]).toBe(3);
  });

  it("shows unpaid orders as waiting for payment", () => {
    const unpaid = { ...snap, orders: [{ ...order, status: "pending", paid_at: null }] };
    const b = bindings(13, unpaid, { orders: order.id });
    expect(b.exact["Awaiting assignment"]).toBe("Waiting for payment");
    expect(b.exact["Paid"]).toBe("Pending");
  });

  it("fills the order and stock summary cards from live data", () => {
    expect(bindings(12, snap, {}).metrics["TOTAL ORDERS"]).toBe("1");
    expect(bindings(8, { ...snap, stock: [{ id: "ACC-1", state: "Available" }] }, {}).metrics["AVAILABLE"]).toBe("1");
    expect(bindings(19, snap, {}).metrics["COLLECTED"]).toBe("৳ 450");
  });

  it("titles detail screens from live records instead of design samples", () => {
    const pay = bindings(20, snap, { payments: order.id });
    const apply = (t: string) => pay.exact[t] ?? pay.pairs.reduce((v, [a, r]) => v.split(a).join(r), t);
    expect(apply("PAY-1049 / Payment")).toBe("TRX9 / Payment");
    expect(bindings(36, snap, {}).exact["REQ-001 / Claude"]).toBe("No request selected");
    expect(bindings(5, snap, {}).exact["Canva Pro / Plans & pricing"]).toBe("Plans & pricing");
  });

  it("picks the first paid undelivered order when nothing is selected", () => {
    expect(current(snap, {}).order?.id).toBe(order.id);
  });
});

describe("buyer delivery view", () => {
  const view = { id: order.id, product_name: "Netflix", amount: 450, status: "paid", created_at: order.created_at, payment_method: "nagad", downloadUrl: null };
  it("shows delivered account details only on paid orders", () => {
    const details = "Email: a@b.co\nPassword: x\nLogin: netflix.com";
    expect(orderStatus({ ...view, accountDetails: details })).toBe("Delivered");
    expect(orderSceneText("Email: demo@example.com", { ...view, accountDetails: details })).toBe(details);
    expect(orderSceneText("Email: demo@example.com", { ...view, status: "pending", accountDetails: details })).not.toContain("Password");
  });
});
