// PayStation hosted checkout (https://www.paystation.com.bd/documentation).
// Pure helpers only: safe to import from tests and server code. No secrets here.

export type GatewayMode = "sandbox" | "live";

export const PAYSTATION_BASE_URL: Record<GatewayMode, string> = {
  sandbox: "https://sandbox.paystation.com.bd",
  live: "https://api.paystation.com.bd",
};

export type GatewayConfig = {
  enabled: boolean;
  mode: GatewayMode;
  merchantId: string;
  password: string;
  payWithCharge: boolean;
};

/** Gateway is usable only when switched on and the active mode has both credentials. */
export function gatewayReady(c: GatewayConfig | null | undefined): c is GatewayConfig {
  return !!c && c.enabled && c.merchantId.trim() !== "" && c.password.trim() !== "";
}

/**
 * Digits only, unique per checkout: PayStation rejects a reused invoice (code 1008).
 * The random tail keeps invoices unguessable, since an invoice reveals its order ids.
 */
export function newInvoiceNumber(now = Date.now(), randomDigits?: string) {
  const tail =
    randomDigits ??
    Array.from(crypto.getRandomValues(new Uint32Array(2)), (n) =>
      String(n % 10000).padStart(4, "0"),
    ).join("");
  return `${now}${tail}`;
}

export const invoicePattern = /^\d{8,30}$/;

export type InitiateResponse = {
  status_code?: string | number;
  status?: string;
  message?: string;
  payment_url?: string;
};

export function paymentUrlFrom(res: InitiateResponse): string | null {
  if (String(res.status_code) !== "200" || res.status !== "success" || !res.payment_url)
    return null;
  try {
    const url = new URL(res.payment_url);
    return url.protocol === "https:" && url.hostname.endsWith("paystation.com.bd")
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export type StatusResponse = {
  status_code?: string | number;
  status?: string;
  message?: string;
  data?: {
    invoice_number?: string;
    trx_status?: string;
    trx_id?: string;
    request_amount?: string | number;
    payment_amount?: string | number;
    trx_amount?: string | number;
    payment_method?: string;
  };
};

export type Settlement =
  | { outcome: "paid"; trxId: string; method: string }
  | { outcome: "pending" }
  | { outcome: "failed" }
  | { outcome: "mismatch"; reason: string };

/**
 * Decide what a PayStation status answer means for our order total.
 * Only a server-to-server status answer is trusted; browser callback params never are.
 */
export function settlementFrom(
  res: StatusResponse,
  invoice: string,
  expectedTotal: number,
): Settlement {
  if (String(res.status_code) !== "200" || !res.data) return { outcome: "pending" };
  const d = res.data;
  if (String(d.invoice_number ?? "") !== invoice) return { outcome: "mismatch", reason: "invoice" };
  const status = String(d.trx_status ?? "").toLowerCase();
  if (status === "failed") return { outcome: "failed" };
  if (status !== "success") return { outcome: "pending" };
  // With "customer pays the charge" PayStation may collect more than requested, never less.
  const paid = Number(d.request_amount ?? d.payment_amount ?? d.trx_amount);
  if (!Number.isFinite(paid) || paid + 0.001 < expectedTotal)
    return { outcome: "mismatch", reason: "amount" };
  return {
    outcome: "paid",
    trxId: String(d.trx_id ?? "").slice(0, 80),
    method: String(d.payment_method ?? "").slice(0, 40),
  };
}

/** Server messages we are happy to show customers as-is; everything else gets a generic line. */
export function customerMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
) {
  const msg = err instanceof Error ? err.message : typeof err === "string" ? err : "";
  if (
    !msg ||
    msg.includes("[") ||
    /supabase|environment|variable|fetch failed|HTTPError|unexpected|undefined|null/i.test(msg)
  )
    return fallback;
  return msg.length > 200 ? fallback : msg;
}
