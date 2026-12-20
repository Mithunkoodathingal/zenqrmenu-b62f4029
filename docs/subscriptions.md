# Subscription frontend delivery

## Implemented
- Starter, Growth and Pro; exact integer-paise prices; annual payment is ten monthly charges for twelve calendar months (including month-end/leap-day clamping).
- Persistent restaurant-scoped fourteen-day Pro trial, configurable duration/features, countdown, reminders and expiry. A restaurant cannot start another trial.
- Shared pricing cards, Growth recommendation, feature comparison, subscription overview, renewal dates, history and simulated invoice previews.
- Dashboard and standalone kitchen/delivery feature gates; menus, tables, branches, staff, monthly orders, storage uploads, campaigns and catering creation capacity checks in the offline request adapter. Existing records remain readable/preserved after restrictions.
- Confirmed simulated purchases; failures leave entitlements unchanged. Downgrades show affected features/excess usage and wait for period end. Early manual renewal retains current features; scheduled downgrade is retained for the extended period end.
- Simulated authorization, automatic and manual renewals, successful/failed outcomes and explicit demo expiry controls. No real payment, tax invoice or Razorpay mandate.

## Files
- `src/live/lib/subscriptions/model.ts` and `.test.ts`: centralized policy and pure calculation tests.
- `src/live/lib/demo/subscriptions/{store,routes,routes.test}.ts`: demo persistence, transitions, request contracts, creation checks.
- `src/live/lib/api/subscriptionCenter.ts`, `src/live/hooks/useSubscriptionCenter.ts`: UI-facing service and shared cache.
- `src/live/components/subscription/{SubscriptionCenter,PlanPicker,FeatureGate}.tsx`: subscription workspace, shared pricing and access prompts.
- Existing integration files: `PricingPage`, `DashboardPage`, `KitchenPage`, `DeliveryStaffPage`, `useSubscription`, `usePremium`, demo owner routes, catering demo data and pricing route metadata.

## Future Django requirements (not implemented here)
Existing paths are retained: `/subscription/api/current/`, `/subscription/api/usage/`, `/subscription/api/invoices/`, `/subscription/api/upgrade/`, `/subscription/api/cancel/`, `/subscription/api/subscription/`, `/subscription/api/plans/`. Existing `/create/`, `/verify/` and Razorpay code are untouched. New demo-only request paths: `/trial/`, `/downgrade/`, `/renew/`, `/renewal-settings/`, `/demo-clock/`, under `/subscription/api/`.

Before go-live:
1. Map current/usage/invoice responses to the documented TypeScript model, or adapt them once in the service. Set commercial limits, taxes and proration policies. Current demo charges the full selected period, without proration.
2. Enforce one trial per restaurant and authoritative feature/usage permissions on Django, not just the frontend. Frontend gates are not security controls.
3. Verify payments server-side and process signed, idempotent provider webhooks before granting access. Never accept a browser-supplied simulated outcome.
4. Implement provider-backed recurring authorization and renewal scheduling, cancel/downgrade effective dates, invoice documents and failed-payment recovery. The current billing mutations explicitly refuse live mode.
5. Replace lazy demo expiry/renewal evaluation with server-scheduled jobs; remove `/demo-clock/` in production. Browser time is demonstration-only.
6. Return measured usage, authorized restaurant-specific records and subscription history. Preserve business data on expiry/downgrade and enforce limits on every backend write.

## Verification
- Policy tests cover plan prices, trial configuration/countdown/expiry, every tier entitlement, Pro-only catering, payment success/failure, scheduled downgrades, calendar validity, renewal authorization/outcomes, all eight capacity categories, persistence and retained data.
- Signed-in browser checks: annual Growth purchase including failed payment, reload persistence, catering upgrade prompt, Pro upgrade, scheduled downgrade/excess usage, authorization, manual renewal failure/success, invoice preview, expiry lock and menu restoration, automatic renewal success/failure.
- Checked desktop and mobile layouts; no real OrbitDine or Razorpay requests in the subscription flow. Full regression suite: 16 files / 132 tests passed. Preview compilation reported build OK.
