# Connection corrections

- [x] Simplify the footer address, remove the payment column, and make one consistent set of policy links work on desktop and mobile.

- [x] Integrate business details and policy links into the original desktop/mobile footer; remove the extra bar.
- [x] Verify footer links, phone layout, and sitewide indexing block.

- [x] Point storefront sign-in and order links to real customer flows on desktop and mobile.
- [x] Remove the browser-only discount and prevent empty carts from showing sample purchases.
- [x] Read real order details and generate truthful pending/paid receipts; preserve the supplied scenes.
- [x] Preserve submitted order references across reloads and show read failures instead of fake empty results.
- [x] Verify signed-in order reads, guest tracking, checkout totals, and phone/desktop navigation.
- [x] Store customer profile details permanently and connect account settings to the signed-in account.
- [x] Remove the second demo admin login and connect admin sign-out to the real account session.
- [x] Keep real admin login and sign-out on the fixed secret admin address, separate from customer login.

Password reset now requests a real email and updates only a recovery session; requesting an actual recovery email and changing the owner's password were not exercised in this pass.

Outside this correction pass: the demo CMS and support submissions still need full connection work. Live payment destinations and delivery files require the owner's real content.

# PayStation gateway

- [x] Admin PayStation settings (Sandbox/Live credentials, environment, charge option, connection test) on the Figma admin Payment settings screen.
- [x] Hosted checkout, return page and IPN, with server-side status verification and idempotent order updates.
- [x] Manual fallback: one-time transaction IDs, no checkout without a payment number, customer-friendly errors.
- [ ] Lovable: apply the migration in docs/paystation.md.
- [ ] Owner: enter live PayStation credentials and send PayStation the IPN URL.

## Figma admin connected (Dec 2026)
- [x] /pv-panel-bc4b658d screens read and write real data (tables + private Storage documents); old -manage panel removed.
- [x] Account stock, delivery and replacement; buyers see delivered details in My orders.
- [x] Contact and product-request forms reach the admin inbox.
- [ ] Coupons are stored but not applied at checkout yet (needs server-side discount in createCartOrder/startGatewayPayment).
- [ ] Homepage/navigation/FAQ/policy edits are stored but the Figma storefront still shows its designed copy.
- [ ] No email sending provider: replies and delivery emails open the admin's mail app.
