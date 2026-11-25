# OrbitDine Stages 3–4 — frontend delivery

## Stage 3
- Operational overview adds order pulse, attention queue, quick actions and main-branch low-stock alerts while retaining summary metrics.
- Delivery management has separate preparation and delivery progress, demo Porter selection, success/failure/timeout scenarios, Ready-triggered idempotent booking, restaurant-rider fallback, departure and restaurant-side handover verification.
- Porter quote is explicitly simulated and customer-paid **preview only**. It is not collected or inserted into food payment; real booking and charge collection await official integration.
- Owner catering package create/edit/delete, quote/revise, confirm/prepare/complete/cancel reads and writes the same demo package/enquiry data as diners. Real accounts use proposed owner contracts through planned.ts and honest unavailable states.
- Pickup/delivery QR hub preserves table QR tools and uses current deployment origin with explicit service/menu context.
- Staff destinations and portal tabs follow server-returned roles; this is presentation, not authorization. Existing marketing, notifications, inventory, branches, reports and payments remain available.
- Public unsubscribe interception is limited to known demo tokens, including when the owner demo is signed in.

## Stage 4
- Discovery-first home replaces QR-first marketing and historical fallback plan prices. Search, location, service, cuisine, favourites and map entry remain usable; the initial collection is explicitly Kozhikode demo data.
- Restaurant profiles provide imagery, cuisine/contact/location, offers, reviews and scheduled menu/catering entry using server-supplied menu links.
- Signed-in legacy profile redirects to the permanent account, with a device-data compatibility link retained.
- Diner delivery quote uses restaurant-scoped public details, not owner settings; demo quotes validate service area and order creation retains address/map coordinates. Checkout cannot proceed without a quote.
- Tracking shows handover code and opens a receipt request rather than leaving an inactive button. Missing real/demo receipt support is shown honestly.
- Existing password activation/login/reset/change, menu add-ons, cash/online payment, pickup and dine-in ordering are retained.

## Evidence
- 72 regression tests passed across 10 files before final seed-compatibility refinement; rerun recorded in final command output.
- Browser signed in as demo diner, added biryani with addon dialog, completed delivery time/address/instructions/review, placed and simulated payment, reached tracking with map/code.
- Signed in as demo owner, selected Porter, accepted/prepared/marked Ready, observed booking, marked departure, verified account tracking persisted, entered diner code, then read back completed order in history with no active card for that order. Another seeded active order correctly remained.
- Catering submitted at owner restaurant, owner quoted ₹12,000, diner enquiry displayed ₹12,000 and Quote received.
- Failed Porter booking produced manual-required timeline; own rider assignment succeeded. Snapshot was taken before the next order-feed refresh, so rider text was stale in that image.
- Home/profile checked at 390×844, 820×1180 and 1148×646: no home horizontal overflow, profile begins at scroll position zero. No browser page errors.

## Not claimed
No backend, deployment, domain configuration or real Porter calls changed. Real emails, Razorpay settlement, receipts, live roles, catering persistence, live GPS and provider charge collection remain unverified/server-dependent. This delivery is frontend implementation and demo evidence, not production acceptance for every master-context feature. Stage 5 administration and broad Stage 6 acceptance remain separate.