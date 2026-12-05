import { describe, expect, it } from "vitest";
import {
  customerMessage,
  gatewayReady,
  invoicePattern,
  newInvoiceNumber,
  paymentUrlFrom,
  settlementFrom,
} from "@/lib/paystation";
import { paymentLabel, orderStatus } from "@/figma/order-display";

const ok = (data: Record<string, unknown>) => ({
  status_code: "200",
  status: "success",
  message: "Transaction found",
  data,
});

describe("PayStation settlement", () => {
  it("marks paid only when PayStation reports success for the full amount", () => {
    expect(
      settlementFrom(
        ok({
          invoice_number: "123456789",
          trx_status: "Success",
          trx_id: "CG20",
          request_amount: "990.00",
          payment_method: "bKash",
        }),
        "123456789",
        990,
      ),
    ).toEqual({
      outcome: "paid",
      trxId: "CG20",
      method: "bKash",
    });
  });

  it("does not mark paid when less money was requested than the order total", () => {
    expect(
      settlementFrom(
        ok({ invoice_number: "123456789", trx_status: "success", request_amount: "10.00" }),
        "123456789",
        990,
      ).outcome,
    ).toBe("mismatch");
  });

  it("does not accept a status answer for a different invoice", () => {
    expect(
      settlementFrom(
        ok({ invoice_number: "999999999", trx_status: "success", request_amount: "990" }),
        "123456789",
        990,
      ).outcome,
    ).toBe("mismatch");
  });

  it("keeps processing and unknown answers pending, and failed as failed", () => {
    expect(
      settlementFrom(
        ok({ invoice_number: "123456789", trx_status: "processing", request_amount: "990" }),
        "123456789",
        990,
      ).outcome,
    ).toBe("pending");
    expect(
      settlementFrom(
        { status_code: "2001", status: "failed", message: "Transaction not found in system" },
        "123456789",
        990,
      ).outcome,
    ).toBe("pending");
    expect(
      settlementFrom(
        ok({ invoice_number: "123456789", trx_status: "Failed", request_amount: "990" }),
        "123456789",
        990,
      ).outcome,
    ).toBe("failed");
  });
});

describe("PayStation helpers", () => {
  it("accepts only a successful https PayStation checkout link", () => {
    expect(
      paymentUrlFrom({
        status_code: "200",
        status: "success",
        payment_url: "https://sandbox.paystation.com.bd/checkout/1/abc",
      }),
    ).toBe("https://sandbox.paystation.com.bd/checkout/1/abc");
    expect(
      paymentUrlFrom({
        status_code: "1008",
        status: "failed",
        message: "Duplicate invoice number.",
      }),
    ).toBeNull();
    expect(
      paymentUrlFrom({
        status_code: "200",
        status: "success",
        payment_url: "https://evil.example.com/pay",
      }),
    ).toBeNull();
  });

  it("creates long unique digit-only invoice numbers", () => {
    const a = newInvoiceNumber(),
      b = newInvoiceNumber();
    expect(a).toMatch(invoicePattern);
    expect(a.length).toBeGreaterThanOrEqual(21);
    expect(a).not.toBe(b);
  });

  it("needs the switch and both credentials before checkout uses the gateway", () => {
    const base = {
      enabled: true,
      mode: "live" as const,
      merchantId: "104-1",
      password: "pw",
      payWithCharge: false,
    };
    expect(gatewayReady(base)).toBe(true);
    expect(gatewayReady({ ...base, enabled: false })).toBe(false);
    expect(gatewayReady({ ...base, password: "" })).toBe(false);
  });

  it("hides technical server errors from customers", () => {
    expect(
      customerMessage(
        new Error("Missing Supabase environment variable(s): SUPABASE_SERVICE_ROLE_KEY"),
        "Try again",
      ),
    ).toBe("Try again");
    expect(
      customerMessage(new Error("This transaction ID has already been used for another order.")),
    ).toBe("This transaction ID has already been used for another order.");
  });
});

describe("Order display for gateway orders", () => {
  it("labels PayStation orders and never shows test payments as delivered", () => {
    expect(paymentLabel("paystation")).toBe("PayStation");
    expect(paymentLabel("paystation-sandbox")).toBe("PayStation (test)");
    expect(
      orderStatus({
        id: "x",
        product_name: "Canva Pro",
        amount: 990,
        status: "test_paid",
        created_at: "",
        payment_method: "paystation-sandbox",
        downloadUrl: null,
      }),
    ).toBe("Test payment (not delivered)");
  });
});
