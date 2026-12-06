// Server-only PayStation calls. Import dynamically inside server function / server route handlers.
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  PAYSTATION_BASE_URL,
  paymentUrlFrom,
  settlementFrom,
  type GatewayConfig,
  type GatewayMode,
  type InitiateResponse,
  type StatusResponse,
} from "./paystation";

export type GatewaySettingsRow = {
  enabled: boolean;
  mode: GatewayMode;
  sandbox_merchant_id: string;
  sandbox_password: string;
  live_merchant_id: string;
  live_password: string;
  pay_with_charge: boolean;
};

const defaults: GatewaySettingsRow = {
  enabled: false,
  mode: "sandbox",
  sandbox_merchant_id: "",
  sandbox_password: "",
  live_merchant_id: "",
  live_password: "",
  pay_with_charge: false,
};

/** Orders remember which environment created them, so a later mode switch cannot mix them up. */
export const methodForMode = (mode: GatewayMode) =>
  mode === "live" ? "paystation" : "paystation-sandbox";
export const modeForMethod = (method: string): GatewayMode | null =>
  method === "paystation" ? "live" : method === "paystation-sandbox" ? "sandbox" : null;

export async function loadGatewaySettings(): Promise<GatewaySettingsRow> {
  const { data, error } = await supabaseAdmin
    .from("payment_gateway_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) {
    // Table missing (migration not applied yet) behaves like "gateway off", so manual checkout keeps working.
    console.error("[paystation] settings read failed:", error.message);
    return defaults;
  }
  if (!data) return defaults;
  const { id: _id, updated_at: _updated, ...row } = data;
  return { ...defaults, ...row, mode: row.mode === "live" ? "live" : "sandbox" };
}

export function configFor(row: GatewaySettingsRow, mode: GatewayMode = row.mode): GatewayConfig {
  return {
    enabled: row.enabled,
    mode,
    merchantId: (mode === "live" ? row.live_merchant_id : row.sandbox_merchant_id).trim(),
    password: mode === "live" ? row.live_password : row.sandbox_password,
    payWithCharge: row.pay_with_charge,
  };
}

async function post(url: string, body: URLSearchParams, headers: Record<string, string> = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
      ...headers,
    },
    body,
    signal: AbortSignal.timeout(20_000),
  });
  const text = await res.text();
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new Error(`PayStation answered ${res.status} without JSON`);
  }
}

export async function initiatePayment(
  config: GatewayConfig,
  p: {
    invoice: string;
    amount: number;
    name: string;
    phone: string;
    email: string;
    callbackUrl: string;
    items: string;
    reference: string;
  },
) {
  const body = new URLSearchParams({
    merchantId: config.merchantId,
    password: config.password,
    invoice_number: p.invoice,
    currency: "BDT",
    payment_amount: String(p.amount),
    pay_with_charge: config.payWithCharge ? "1" : "0",
    reference: p.reference,
    cust_name: p.name,
    cust_phone: p.phone,
    cust_email: p.email,
    callback_url: p.callbackUrl,
    checkout_items: p.items,
  });
  const res = (await post(
    `${PAYSTATION_BASE_URL[config.mode]}/initiate-payment`,
    body,
  )) as InitiateResponse;
  const url = paymentUrlFrom(res);
  if (!url) console.error("[paystation] initiate failed:", res.status_code, res.message);
  return url;
}

export async function fetchPaymentStatus(config: GatewayConfig, invoice: string) {
  return (await post(
    `${PAYSTATION_BASE_URL[config.mode]}/transaction-status`,
    new URLSearchParams({ invoice_number: invoice }),
    { merchantId: config.merchantId },
  )) as StatusResponse;
}

export type InvoiceResult = {
  found: boolean;
  outcome: "paid" | "pending" | "failed" | "mismatch";
  test: boolean;
  orderIds: string[];
  total: number;
};

/**
 * Ask PayStation (server to server) how an invoice ended and record it. Safe to call repeatedly
 * from the browser callback and the IPN: rows only ever move from pending to paid.
 */
export async function settleInvoice(invoice: string): Promise<InvoiceResult> {
  const { data: rows, error } = await supabaseAdmin
    .from("orders")
    .select("id,amount,status,payment_method")
    .eq("payment_invoice", invoice);
  if (error) throw new Error("Could not load this payment. Please try again.");
  if (!rows?.length)
    return { found: false, outcome: "pending", test: false, orderIds: [], total: 0 };

  const mode = modeForMethod(rows[0]?.payment_method ?? "");
  const orderIds = rows.map((r) => r.id);
  const total = rows.reduce((s, r) => s + Number(r.amount), 0);
  const base = { found: true, test: mode === "sandbox", orderIds, total };
  if (!mode) return { ...base, outcome: "mismatch" };
  const paidStatus = mode === "live" ? "paid" : "test_paid";
  if (rows.every((r) => r.status === paidStatus)) {
    // Idempotent: catches a coupon use an earlier call could not record.
    const { markCouponPaid } = await import("./coupons.server");
    await markCouponPaid(supabaseAdmin, invoice);
    return { ...base, outcome: "paid" };
  }

  const config = configFor(await loadGatewaySettings(), mode);
  if (!config.merchantId) return { ...base, outcome: "pending" };
  const settlement = settlementFrom(await fetchPaymentStatus(config, invoice), invoice, total);
  if (settlement.outcome === "mismatch")
    console.error("[paystation] settlement mismatch:", invoice, settlement.reason);
  if (settlement.outcome !== "paid") return { ...base, outcome: settlement.outcome };

  // Sandbox successes are recorded as test_paid so test money never unlocks real downloads.
  const { error: updateError } = await supabaseAdmin
    .from("orders")
    .update({
      status: paidStatus,
      trx_id: settlement.trxId,
      gateway_method: settlement.method,
      paid_at: new Date().toISOString(),
    })
    .eq("payment_invoice", invoice)
    .eq("status", "pending");
  if (updateError)
    throw new Error("Payment received but the order could not be updated. Please contact support.");
  const { markCouponPaid } = await import("./coupons.server");
  await markCouponPaid(supabaseAdmin, invoice);
  return { ...base, outcome: "paid" };
}
