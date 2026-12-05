# Roadmap — Backend audit & integration

## Owner tools on demo data (Nov 8) — verified in the demo owner account (demo / demo1234)
- [x] Demo owner account with sample restaurant, menu, branches, stock, orders, coupons, customers, staff, partners
- [x] Inventory adjust / purchase / history, per branch (branch switcher above Inventory and Recipes)
- [x] Branches: create, open/close, make main, delete, per-branch menu/category overrides
- [x] Recipes linked to inventory ingredients, cost and portions left per branch
- [x] Stock held on confirm, used on complete, returned on cancel; confirm blocked when stock is short
- [x] Original vs discounted price + % off in owner form, menu, cart and checkout
- [x] Coupon "Show on menu" checkbox + audience (everyone / signed-in / specific customers); offers box on menu
- [x] Branch payment accounts (inherit / own + verify, format check only), routing and reconciliation
- [x] Marketing: consent-aware email campaigns, attach offers, unsubscribe page
- [x] Diner registration + sign-in by email code, consent checkbox, profile photo; staff and partner photos
- [x] Delivery partner assignment (busy partners blocked, reassign/unassign)
- [x] Restaurant location: search, map zoom to saved pin, coordinates, phone field fix
- [ ] Django backend for all of the above (blocked on server work; demo emails aren't sent and Razorpay isn't contacted)

## Current discovery and checkout request
- [x] Frontend customer sign-in guards for coupons and reviews; guest review form reproduction and rejection tests passed.
- [x] Map above filters, service selectors, cuisine icons and restaurant pin details.
- [x] Restaurant-scoped hours and pickup/delivery details, with next available scheduling (demo verified).
- [x] Review order mode switching, utensils and recipient-specific tips; pickup and delivery review flows verified.
- [ ] Server follow-up: publish restaurant coordinates/hours/offers/service modes and public detail endpoint; support catering, utensils/tips, customer-only coupon validation and verified reviews. Blocked on Django deployment; live order/payment behavior not verified.

- [x] Audit frontend + GitHub backend; gap matrix (see backend ZIP `LOVABLE_AUDIT.md`)
- [x] Module 1: Coupons (BOGO, per-user limit, weekdays) + Reviews moderation — backend + frontend
- [ ] Module 2: Inventory (stock, history, purchases) + order print-status
- [ ] Module 3: Delivery partners, assignment, tracking, location, working hours, settings
- [ ] Module 4: Reports, analytics, dashboard widgets, search
- [ ] Module 5: Branches, notifications, scheduled reports (backend endpoints missing)
- [ ] Owner: deploy backend ZIP, run migration 0032 on a DB backup, test live
- [ ] KDS: completed orders stay visible after refresh (carried over)

## Feature Completion spec (Nov 2026)
- [x] Phase A/B audit + architecture (decisions approved)
- [x] Phase C frontend: customer login/account, order history, verified reviews, coupon flow, add-on picker, branches, recipes/inventory, delivery staff + customer tracking, staff role dashboards, nearby restaurants — then demo
- [x] Phase D1: frontend integration fixes (payment URLs/fields, Test Connection removed, staff fields/roles, partner fields/availability/assign, single branch URL, real server errors) — awaiting signed-in test by owner
- [x] Phase D2 frontend on demo data (server still pending): 1 inventory adjust/purchase/history + data structure → 2 branches API (shared menu + overrides, branch inventory) → 3 recipes on inventory ingredients → 4 reserve/deduct/release on order status → 5 customer auth → 6 other missing APIs
- [x] Delivery partner photo upload (frontend sends multipart; server create view still ignores files)

## Major Platform Enhancements spec (Nov 6 2026)
- [x] Phase 1: customer accounts (email code), profile + marketing opt-in, saved addresses, checkout address picker, guests dine-in only — backend ZIP delivered, awaiting owner deploy + migrate
- [x] Phase 2 (frontend; server fields email, cuisines, google_business_url pending): mandatory restaurant email/phone, reviews on restaurant profile, Google Business widget, cuisines
- [ ] Phase 3: order handover code (email) for pickup/delivery, fulfilment status, suspension rule, admin compliance
- [x] Phases 4–7 frontend on demo data: discounted prices + coupon visibility, branch payments, marketing emails + offers
- [x] D2 frontend: inventory → branches → recipes → stock reserve/deduct
- [ ] Remove demo data (src/lib/demo) once real backend is connected
- [x] Fresh Django backend rebuild, three stages, each ZIP includes earlier stages
  - [x] Stage 1: accounts, restaurants, branches, menu, tables/QR, plans — `ZenQRMenu_Backend_Stage1.zip` (27 checks on SQLite + PostgreSQL; website sign-up → restaurant → menu → table → diner menu tested live)
  - [x] Stage 2: customers, orders, checkout pricing, coupons, payments, receipts, subscriptions — `ZenQRMenu_Backend_Stage2.zip` (69 checks on SQLite + PostgreSQL; diner sign-up by email code → coupon dine-in order → pickup order → owner confirm/prepare/ready (handover email)/complete → cash payment + receipt tested live). Not tested: real Razorpay keys, paid plan checkout.
  - [x] Stage 3: inventory/recipes/stock, delivery, KDS, staff, notifications, reviews, marketing, analytics/reports — `ZenQRMenu_Backend_Stage3.zip` (complete server; 126 checks on SQLite + PostgreSQL). Not tested live in the browser against the website; real Razorpay, WhatsApp/push alerts not connected.
  - [ ] Owner: deploy Stage 3 ZIP to api.zenqrmenu.com (fresh database), set up hourly `send_scheduled_reports`, then test live and remove demo data

## Nov 10 — regression check, map, demo ordering, catering, kitchen sync, account tracking
- [x] Git cleanup investigation: nothing lost in the project; GitHub main is complete
- [x] Home page: "Find nearby restaurants" with Pick-up/Delivery/Catering, Find button, current location; navbar link
- [x] Map no longer covers the Delivery details dialog (desktop/tablet/mobile checked)
- [x] Demo diner: demo restaurants order end to end; real restaurants show a clear note instead of a server rejection
- [x] Account page: Active orders with live steps + map until handover code is confirmed
- [x] Catering: packages, event details, enquiry + status page (demo works; real restaurants show "not available yet")
- [x] Kitchen status: shared status mapping, kitchen_status fallback, refresh when screen wakes (demo verified with two orders)
- [ ] Server: catering endpoints; handover_code/handover_confirmed on customer orders; confirm live table-menu sync on orbitdine.com after deploy
- [x] Permanent diner accounts: password login, email-code activation, forgot/reset/change password (frontend + Stage 4 backend ZIP)
- [x] Online payment choice on pickup/delivery + Pay now on tracking page
- [ ] Deploy Stage 4 backend and set SMTP (Zoho) + FRONTEND_URL — blocked on server access; real email delivery and real Razorpay payments not verified here

## OrbitDine transformation — approved Nov 25
- [x] Stage 1: evidence-based route and feature audit (`docs/ORBITDINE_AUDIT.md`)
- [x] Stage 2: centralized identity, tokens, restaurant shell and diner navigation
- [x] Verify this delivery on desktop/mobile/tablet and existing regression tests (55 passed; `docs/ORBITDINE_STAGE_1_2.md`)
- [x] Stage 3 frontend: operational overview, delivery dispatch with demo-only Porter/fallback, owner catering, service QR hub and server-role navigation; existing marketing/notification/inventory/payment tools preserved
- [x] Stage 4 frontend: discovery-first diner home, restaurant profiles with reviews, compatible account entry, restaurant-scoped delivery quotes/address tracking and visible handover codes
- [x] Verify Stage 3/4: 72 tests; signed-in demo delivery → payment → Porter Ready booking → account tracking → owner code confirmation; catering submission → owner quote → diner readback; manual fallback; discovery at phone/tablet/desktop
- [ ] Live operations remain blocked on Django deployment/official provider integration: owner catering contracts, server staff authorization, email/payment/receipt verification, real delivery booking and provider-charge collection; no backend changed
- Scheduled Stage 5: platform administration — capability must be established before adding live controls
- Scheduled Stage 6: full acceptance walkthroughs after remaining stages

## Final remediation
- [x] Phase 1 audit, Phase 2 Django Admin demo switches (server ZIP Stage 5), Phase 3 website follows switches
- [ ] Deploy Stage 5 server ZIP + migrate (until then published site hides demo)
- [ ] Phase 4 move direct server callers to shared client; Phases 5–9
