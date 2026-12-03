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