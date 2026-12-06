import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useStore } from "@/figma/store";
import { whatsappLink } from "@/figma/SupportWidget";
import { verifyGatewayPayment } from "@/lib/payment.functions";
import { invoicePattern } from "@/lib/paystation";

// PayStation sends the customer back to /payment/paystation/<invoice>?status=Successful|Failed|Canceled&…
// The invoice lives in the path because the router would parse a long numeric query value as a
// number and lose digits. Query values are only hints; the server asks PayStation before showing "paid".
const search = z.object({
  status: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/payment/paystation/$invoice")({
  validateSearch: search,
  head: () => ({
    meta: [{ title: "Confirming payment | 5xtools" }, { name: "robots", content: "noindex" }],
  }),
  component: PaymentReturn,
});

type View = "checking" | "pending" | "error";

function PaymentReturn() {
  const { status } = Route.useSearch();
  const { invoice } = Route.useParams();
  const store = useStore();
  const navigate = useNavigate();
  const verify = useServerFn(verifyGatewayPayment);
  const [view, setView] = useState<View>("checking");
  const [attempt, setAttempt] = useState(0);
  const done = useRef(false);
  const storeRef = useRef(store);
  storeRef.current = store;
  const cancelled = /^(failed|canceled|cancelled)$/i.test(status ?? "");

  useEffect(() => {
    if (!store.ready || done.current) return;
    if (!invoicePattern.test(invoice)) {
      setView("error");
      return;
    }
    let alive = true;
    setView("checking");
    void (async () => {
      try {
        const r = await verify({ data: { invoice } });
        if (!alive) return;
        if (r.found && r.outcome === "paid") {
          done.current = true;
          if (storeRef.current.finishOrder(r.orderIds))
            void navigate({ to: "/order/received", replace: true });
          else void navigate({ to: "/account/orders", replace: true });
          return;
        }
        if (
          !r.found ||
          r.outcome === "failed" ||
          r.outcome === "mismatch" ||
          (cancelled && r.outcome === "pending")
        ) {
          // Not paid: the cart is still there, so the customer can simply try again.
          done.current = true;
          void navigate({ to: "/payment/not-completed", replace: true });
          return;
        }
        setView("pending");
      } catch {
        if (alive) setView("error");
      }
    })();
    return () => {
      alive = false;
    };
  }, [store.ready, invoice, attempt, cancelled, verify, navigate]);

  // PayStation can take a few seconds to settle a wallet payment: re-check a few times on our own.
  useEffect(() => {
    if (view !== "pending" || attempt >= 5) return;
    const t = window.setTimeout(() => setAttempt((a) => a + 1), 4000);
    return () => window.clearTimeout(t);
  }, [view, attempt]);

  return (
    <main className="mx-auto grid min-h-screen max-w-xl place-content-center px-5 py-16 text-center">
      {view === "checking" && (
        <>
          <h1 className="text-3xl font-medium">Confirming your payment…</h1>
          <p className="mt-3 text-muted-foreground">
            Please keep this page open. This usually takes a few seconds.
          </p>
        </>
      )}
      {view === "pending" && (
        <>
          <h1 className="text-3xl font-medium">Your payment is still processing</h1>
          <p className="mt-3 text-muted-foreground">
            If money was taken, your order will be confirmed automatically as soon as PayStation
            tells us. You can check My orders in a few minutes.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button onClick={() => setAttempt((a) => a + 1)}>Check again</Button>
            <Button asChild variant="outline">
              <Link to="/account/orders">My orders</Link>
            </Button>
          </div>
        </>
      )}
      {view === "error" && (
        <>
          <h1 className="text-3xl font-medium">We couldn’t confirm this payment</h1>
          <p className="mt-3 text-muted-foreground">
            If money was taken, contact support with your payment details and we will sort it out.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {invoicePattern.test(invoice) && (
              <Button onClick={() => setAttempt((a) => a + 1)}>Try again</Button>
            )}
            <Button asChild variant="outline">
              <a href={whatsappLink(store.settings.whatsapp, `Hi 5xtools, I need help with payment ${invoice}.`)} target="_blank" rel="noopener noreferrer">WhatsApp support</a>
            </Button>
          </div>
        </>
      )}
    </main>
  );
}
