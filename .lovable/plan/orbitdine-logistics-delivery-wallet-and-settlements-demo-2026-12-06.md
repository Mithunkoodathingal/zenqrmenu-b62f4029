# OrbitDine Logistics, Delivery Wallet and Settlements (demo)

Adds the full logistics and money flow from the attached brief as a working, clearly labelled DEMO. Nothing reaches Porter, Razorpay or the real OrbitDine server; every new screen talks to the in-browser demo server through real-looking endpoint paths, so it can be wired to the backend later.

## What exists today
- Restaurant dashboard with role-filtered tabs (owner, manager, cashier, etc.), Orders, Kitchen, Dispatch, Delivery settings.
- Checkout shows a simple distance-based delivery charge from the demo server.
- There is no Super Admin area at all yet.

## What will be added

### 1. Super Admin console (new page `/admin`)
A demo admin sign-in ("Continue as demo admin") opens a console using the existing dashboard sidebar and cards. 11 sections:
Overview · Porter setup · Central Porter wallet · Delivery pricing · Rate card estimator · Restaurant wallets · Credit facilities · Bookings & tracking · Settlements · COD reconciliation · Reports & audit log.
All lists are searchable and filterable; adjustments need a reason and appear in the audit log; credentials show as masked placeholders only.

### 2. Restaurant dashboard — new "Delivery Wallet" tab
Available, reserved and outstanding shown as three clearly different cards, plus credit limit / used / remaining. Recharge with suggested amounts (₹1,000 / ₹2,500 / ₹5,000) or custom, simulated payment confirmation, full transaction history, order-wise delivery costs, reimbursements, low-balance banner, credit application and its status.
Owner: everything. Manager: balances and delivery history only, no recharge-approval or credit actions. Other roles: hidden.

### 3. Checkout
For delivery orders: serviceability check → quote (marked "Live demo quote" or "Estimated – rate card") → breakdown: Food, Porter fare, OrbitDine fee, Delivery charge, Total. Restaurant funding is checked before "Place order"; the customer never sees wallet details, only "delivery unavailable, choose pickup" if funding fails.

### 4. Orders, kitchen and tracking
Marking a delivery order READY runs: reserve wallet funds → check credit → check central balance → re-quote → book Porter (simulated) → show driver name, phone, vehicle. Timeline: Quote obtained → Confirmed → Preparing → Ready → Booking requested → Driver assigned → Picked up → In transit (simulated moving map pin) → Delivered, plus Cancelled / Failed. "Assign own rider" (existing manual delivery) remains available on every failure. Customer tracking page shows the same steps.

### 5. Order-level reconciliation
Each order shows separate entries: quote, customer charge, restaurant advance, actual Porter cost, customer collection, reimbursement, OrbitDine revenue, each with its own status (Payment captured, Transfer pending, Transfer created, Settlement completed, Reimbursement pending, Reconciled, Failed, Refunded, Disputed). "Transfer created" is never shown as settled. COD tracks who collected cash, amount owed to OrbitDine and its settlement; reimbursement waits until collection is accounted for.

### 6. Demo scenario switcher
In the admin console and in the restaurant wallet, a small "Demo scenarios" panel forces the 12 failure cases (low balance, credit limit hit, Porter down, no quote, booking rejected/timeout, fare differs, customer cancel, Porter cancel, payment fail, settlement fail, partial COD, manual fallback) so each can be shown to a client.

### Seed data
3 restaurants (the existing Kozhikode demo restaurants) with branches, wallets in different states (healthy, low, on credit), 2 credit applications, ~20 bookings across all statuses, payments, COD records and reconciliation rows. Everything resets on reload, like the rest of the demo.

## Money rules (enforced in one place and covered by tests)
- Delivery charge = Porter fare + fee; fee can be percentage, fixed or hybrid, with global → city → restaurant overrides, a minimum fee, and promotions/free delivery.
- Whole-paise arithmetic, INR formatting.
- A reservation can be spent once; credit can never exceed the approved limit; no automatic booking without enough funds.
- Failed or cancelled bookings release the reservation.
- If the final Porter fare is higher than the quote, the customer still pays the approved amount; the difference is recorded as a variance for the restaurant or OrbitDine, as set in pricing settings.
- Repeating an action (double-click on READY, retrying a recharge) never creates a second booking or ledger entry.

## Technical details
- New demo modules: `src/live/lib/demo/logistics/` (`db.ts` seed + state, `pricing.ts`, `ledger.ts`, `booking.ts`, `scenarios.ts`, `routes.ts` registered in the existing demo server install).
- New API client `src/live/lib/api/logistics.ts` with proposed endpoints, such as `/api/logistics/quote/`, `/api/logistics/wallet/`, `/api/logistics/wallet/recharge/`, `/api/logistics/bookings/`, `/api/admin/logistics/...`. They are documented in `docs/logistics-api.md` as the future backend contract.
- UI: `src/live/components/logistics/*` reusing existing ui cards, tables, dialogs, badges; new tab key `wallet` in DashboardPage plus `portalNavigation` role rules; new route `src/routes/admin.tsx` rendering a `LivePage` with `AdminLogisticsPage`.
- Hook into existing flows only at: checkout delivery breakdown, OrdersManager/Kitchen READY action, DeliveryDispatch manual fallback, CustomerTrackingPage timeline.
- Vitest tests for pricing, reservation/double-spend, credit limit, fare variance, COD reimbursement order and idempotency; Playwright run through the 8 end-to-end scenarios in the brief.
- Existing API contracts, Razorpay code and env settings stay as they are.
