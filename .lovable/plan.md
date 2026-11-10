# Account tracking fix + answers on payment and OTP

## 1. Why the map and status disappear on My account

The order in your screenshot (#ZD-1007) was placed at **Zen Demo Kitchen**, the demo *owner* restaurant. Those orders are saved in the owner's demo kitchen records. My account only reads the diner's own demo orders (Paragon, etc.), so ZD-1007 never appears there. The tracking page also stays at "Order Received" until you move it forward in the owner dashboard, and it has no handover code.

Fix:
- My account will also list the signed-in diner's orders from Zen Demo Kitchen (matched by email), with status and map, in **Active orders**.
- Zen Demo Kitchen pickup/delivery orders get a 4-digit handover code. They stay in Active orders until the code is confirmed (diner-side demo box or owner side), then move to history as Delivered/Picked up.
- Status shown is the same on My account, the tracking page and the owner dashboard (shared status rules).
- Add a test: an owner-demo delivery order shows in My account as active until the code is confirmed.

## 2. How payment works on online orders today (answer)

- Pickup and delivery checkout currently send **cash only** (pay at counter / cash on delivery). There is no online payment step yet.
- Razorpay is wired only for **restaurant subscription plans** (Pricing page).
- The new backend (Stage 2 ZIP) already supports Razorpay for orders: it creates a payment order for the restaurant's (or branch's) Razorpay account, checks the signature, and marks the order paid.

Proposed (included in this plan unless you say otherwise):
- Add a **Pay online / Pay on pickup or delivery** choice on the review-order page, shown only when the restaurant has online payment turned on.
- Pay online: order is created as "awaiting payment", Razorpay opens, and the kitchen only receives it once payment is confirmed by the server. Failed/closed payment leaves the order unpaid with a "Retry payment" button.
- Online-payment incentive (owner setting) is shown as a discount line when Pay online is chosen.
- In the demo, a simulated "payment succeeded" step replaces Razorpay; real restaurants use real Razorpay once the new backend is live.

## 3. How OTP verification works (answer)

- **Diner sign-in / sign-up:** email-only. The diner enters their email, receives a 6-digit code, enters it; the server returns a diner session (kept separate from restaurant logins). SMS is planned for later. Demo: `demo@zenqrmenu.com`, code `123456`.
- **Handover (pickup/delivery):** when the order is placed, the server creates a 4-digit code, sent to the diner by email and shown in My account. The rider or counter types it in; only then is the order completed (cash orders are then marked paid). Dine-in needs no code.

No changes planned to OTP itself.

## Technical details
- `plannedApi.myOrders` (demo branch): merge owner-DB orders where `customer_email` matches the session email; map to `CustomerOrderSummary`.
- `createOwnerOrder` in `demo/owner/routes.ts`: add `handover_code` / `handover_confirmed_at` for non-dine-in; owner "complete" requires the code; `demoConfirmHandover` handles owner-DB ids (995xxxx).
- Payment: `PickupPage`/`DeliveryPage` use `payment_method` from new selector; Razorpay flow via existing `src/lib/razorpay.ts` against the Stage 2 order-payment endpoints through `planned.ts` (NotAvailableYet on the old server).
