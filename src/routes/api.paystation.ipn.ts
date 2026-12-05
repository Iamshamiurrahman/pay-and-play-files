import { createFileRoute } from "@tanstack/react-router";
import { invoicePattern } from "@/lib/paystation";

// PayStation IPN: server-to-server POST (JSON) after a successful payment. The body is unsigned,
// so it is used only to learn the invoice number; the result is re-checked with PayStation's
// transaction-status API before any order changes. Retries are harmless (settleInvoice is idempotent).
export const Route = createFileRoute("/api/paystation/ipn")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let invoice = "";
        try {
          const body = (await request.json()) as { invoice_number?: unknown };
          invoice = String(body?.invoice_number ?? "").trim();
        } catch {
          return Response.json({ status: "error", message: "invalid body" }, { status: 400 });
        }
        if (!invoicePattern.test(invoice))
          return Response.json({ status: "error", message: "invalid invoice" }, { status: 400 });
        try {
          const { settleInvoice } = await import("@/lib/paystation.server");
          const result = await settleInvoice(invoice);
          if (!result.found)
            return Response.json({ status: "error", message: "unknown invoice" }, { status: 404 });
          // Anything but "paid" asks PayStation to retry later.
          if (result.outcome !== "paid")
            return Response.json({ status: "error", message: result.outcome }, { status: 409 });
          return Response.json({ status: "success" });
        } catch (e) {
          console.error("[paystation] IPN failed:", e);
          return Response.json({ status: "error" }, { status: 500 });
        }
      },
    },
  },
});
