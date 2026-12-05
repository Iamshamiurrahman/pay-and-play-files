<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Store content (products, categories, site settings) lives in the database and is edited from the Figma admin at /pv-panel-bc4b658d (the only admin panel); never hardcode catalog data. Why: the owner manages everything through the CMS.
- Orders are created and tracked only through server functions in src/lib/orders.functions.ts; download links are returned only for paid orders. Why: download_url must never reach the browser for unpaid buyers.
- The storefront pages (/, /shop, /product, /cart, /checkout, /orders, /search...) render the Figma export in src/figma (scene JSON + ScenePage); edit design there, not by rebuilding layouts. Why: user wants the site identical to their Figma file.
- Phones and tablets (≤1199px) render the mobile Figma scenes (scaled up to 1.5x, centered) from src/figma/mobile (MobileScenePage); ScenePage switches by matching paths between the desktop and mobile screen lists. Why: the user supplied a separate native mobile design; desktop scaled below 1200px made text unreadably small.
- Account pages (/sign-in, /verify-code, /account/*, password pages) render the Figma Account export in src/account (AccountPage picks desktop/mobile frame itself); its state uses a separate StoreProvider mounted in __root. Why: user supplied the Account tab as its own Figma package; sign-in is real email-code login (Supabase OTP); /account/orders shows the user's orders matched by verified email via getMyOrders (src/lib/my-orders.functions.ts).
- Unknown URLs render the desktop/mobile Figma export in src/not-found through the root notFoundComponent; /404 provides optional layout previews, and actions reuse existing store routes and Account dialogs. Why: preserves the supplied 404 design without replacing the router or adding mock business flows.
- Help pages (/help, /contact, /request-product, /about and policy pages) render the Figma Help export in src/help with HelpProvider mounted in __root; contact and product-request submissions are saved through submitHelpRequest as admin Support tickets / Product requests. Why: preserves all 16 supplied desktop/mobile designs and delivers messages to the team.
- /pv-panel-bc4b658d/* (secret admin path, no /admin route) renders the Figma Admin CMS export in src/admin-cms (54 screens, admin-role gated) wired to real data: getAdminSnapshot/runAdminAction in src/lib/admin-cms.functions.ts (admin role checked on the server). Tables back products, categories, orders, customers/payments (from orders), site_settings, payment_gateway_settings and user_roles; data with no table (account stock, deliveries, plans, coupons, refunds, pages, FAQs, policies, tickets, product requests, rules, notifications, notes, activity) is JSON in the private Storage bucket admin-cms (service role only, src/lib/admin-cms.server.ts); media images go to the public bucket cms-media. bindings.ts swaps the design's sample values for the live record. The old /pv-panel-bc4b658d-manage panel was removed. Why: user wanted the Figma admin as the only panel, connected to the database without Lovable migrations.
- Delivered account details (Email/Password/Login block) are stored per order in admin-cms deliveries and returned to the buyer only for paid orders (getMyOrders, trackOrder). Why: stock delivery must not leak credentials before payment.
- Admin sign-in and reset-request screens are public un-nested routes using the Figma CMS frames and real Auth; the managed account gate sends admin URLs to the dedicated admin sign-in, role checks still protect the workspace, and sign-out clears queries and returns there. Keep login fields in ephemeral component state, not CMS drafts. Why: admin entry stays separate from customer entry without storing passwords or weakening access checks.
- Figma storefront reads names/prices from the products table via getCatalog (src/lib/catalog.functions.ts), matching products.slug to the Figma brand id; checkout "Pay" opens PayDialog which calls startGatewayPayment (prices recomputed server-side, PayStation hosted checkout). Why: real orders without changing the Figma layout.

- New signups get role 'user' only; admin is granted only to the owner email hardcoded in handle_new_user_role(). Why: customers now sign up, so first-signup-admin was unsafe.
- Customer order entry points share authenticated MyOrders; detail and receipt scenes receive server-read order data, and guest tracking requires the full order UUID plus checkout email. Why: previews must not impersonate purchases or payment confirmation.
- Customer contact details live in owner-only public.profiles and use authenticated profile functions; the verified auth email is read-only in settings. Why: browser storage is not durable identity and editing a contact number must not grant order access.
- Online payment uses PayStation hosted checkout (src/lib/paystation*.ts, src/lib/payment.functions.ts, /payment/paystation/$invoice, POST /api/paystation/ipn). Orders become paid only after a server-to-server transaction-status check whose amount covers the order; sandbox successes become test_paid. Credentials live in service-role-only payment_gateway_settings and are edited on the Figma admin Payment settings screen (/pv-panel-bc4b658d/payment-settings), never returned to the browser. See docs/paystation.md. Why: payments must confirm themselves without trusting the browser or the unsigned IPN.
- Checkout takes payment only through PayStation; manual bKash/Nagad Send Money (createCartOrder) was removed at the owner's request. If PayStation is off or missing credentials, checkout shows "Payment unavailable". Why: the owner does not want manual transaction-ID payments.
- Checkout totals do not apply browser-only promo discounts until a server-validated promotion system exists. Why: the amount shown must match the database-computed amount.
- Extend Figma footer scenes through the shared footer-scene adapter and reuse those scenes on legal pages; keep business data in the shared legal business definition. Why: compliance details stay inside the supplied design across desktop and mobile exports.
