# PayStation payment gateway

Checkout can take payment through PayStation's hosted checkout (bKash, Nagad, Rocket, Upay, Visa/Mastercard).
Docs: https://www.paystation.com.bd/documentation

## 1. Database change (ask Lovable — do not add migrations by hand)

Paste this into Lovable chat:

> Please add this database migration exactly as written (for the PayStation payment gateway). The new table must stay readable and writable only by the service role — do not add any RLS policies for anon or authenticated.
>
> ```sql
> create table public.payment_gateway_settings (
>   id int primary key default 1 check (id = 1),
>   enabled boolean not null default false,
>   mode text not null default 'sandbox' check (mode in ('sandbox', 'live')),
>   sandbox_merchant_id text not null default '',
>   sandbox_password text not null default '',
>   live_merchant_id text not null default '',
>   live_password text not null default '',
>   pay_with_charge boolean not null default false,
>   updated_at timestamptz not null default now()
> );
> alter table public.payment_gateway_settings enable row level security;
> revoke all on public.payment_gateway_settings from anon, authenticated;
> insert into public.payment_gateway_settings (id) values (1) on conflict (id) do nothing;
>
> alter table public.orders
>   add column payment_invoice text,
>   add column gateway_method text,
>   add column paid_at timestamptz;
> create index orders_payment_invoice_idx on public.orders (payment_invoice);
> create index orders_trx_id_lower_idx on public.orders (lower(trx_id));
> ```



## 2. Turn it on (admin → Settings → Payments, /pv-panel-bc4b658d/payment-settings)

1. Enter the Sandbox Merchant ID / Password, keep the environment on **Sandbox**, save, press **সংযোগ পরীক্ষা করুন**.
   PayStation's public sandbox account (from their docs) works for a first test: `104-1653730183` / `gamecoderstorepass`.
2. Switch the gateway on and place a test order. Sandbox successes are stored as `test_paid` and never unlock delivery.
3. Enter the Live Merchant ID / Password from PayStation, switch the environment to **Live**, save, test again.
4. Send PayStation the IPN URL shown in the panel: `https://5xtools.com/api/paystation/ipn`.

## How it works

- `startGatewayPayment` (src/lib/payment.functions.ts) creates pending orders with server-side prices and one shared
  `payment_invoice`, then asks PayStation for a checkout link. Orders record the environment in `payment_method`
  (`paystation` or `paystation-sandbox`).
- PayStation returns the customer to `/payment/paystation/<invoice>`. That page calls `verifyGatewayPayment`, which asks
  PayStation's transaction-status API (server to server) and only then marks the orders `paid`.
- PayStation's IPN (`POST /api/paystation/ipn`) runs the same check, so a customer who closes the tab still gets their
  order confirmed. Both paths are idempotent: orders only move from `pending` to `paid`.
- Callback query values and the IPN body are never trusted on their own; the amount PayStation reports must cover the
  order total.
- Merchant passwords live only in `payment_gateway_settings` (service-role only) and are never sent to the browser.
- Checkout is PayStation-only. When the gateway is off or has no credentials, customers see "Payment unavailable".

## Payment banner

PayStation requires its "Verified by PayStation" banner on the site. It is `public/paystation-banner.png`, shown in the shared footer (`src/figma/footer-scene.ts`, node `Business footer / paystation`) and on the checkout PayStation card (`src/figma/PayStationChoice.tsx`).
