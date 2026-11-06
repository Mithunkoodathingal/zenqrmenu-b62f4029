# Roadmap — Backend audit & integration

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
- [ ] Phase D2 (strict order): 1 inventory adjust/purchase/history + data structure → 2 branches API (shared menu + overrides, branch inventory) → 3 recipes on inventory ingredients → 4 reserve/deduct/release on order status → 5 customer auth → 6 other missing APIs
- [ ] Delivery partner photo upload (server create view ignores files)

## Major Platform Enhancements spec (Nov 6 2026)
- [x] Phase 1: customer accounts (email code), profile + marketing opt-in, saved addresses, checkout address picker, guests dine-in only — backend ZIP delivered, awaiting owner deploy + migrate
- [x] Phase 2 (frontend; server fields email, cuisines, google_business_url pending): mandatory restaurant email/phone, reviews on restaurant profile, Google Business widget, cuisines
- [ ] Phase 3: order handover code (email) for pickup/delivery, fulfilment status, suspension rule, admin compliance
- [ ] Phases 4–8: discounted prices + coupon visibility, branch payments, marketing emails + offers, discovery, final testing
- [ ] Then resume D2: inventory → branches → recipes → stock reserve/deduct
- [ ] Remove demo data (src/lib/demo) once real backend is connected
