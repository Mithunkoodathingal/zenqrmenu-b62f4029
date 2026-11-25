# OrbitDine frontend audit — 25 November 2026

## Scope and evidence

Both uploaded master-context copies are identical and were read in full alongside the transformation brief. Source audit covers **36 explicit route patterns, the catch-all route, and 24 dashboard tabs**. There are 37 files in `src/pages`, including an unrouted wrapper. “Implemented” means a screen and service wiring exist, not that the deployed Django server works. Test and browser results are separately documented below. No backend, endpoint, deployment or credential changes are part of this delivery.

## Route inventory

| Route | Source classification | Current capability and limitations |
|---|---|---|
| `/` | Partial, API-dependent | Existing two-audience home, discovery entry and QR-first marketing sections; full discovery-first redesign remains Stage 4. |
| `/about` | Implemented UI | Informational page. |
| `/features` | Implemented UI | Existing features page; broader product copy remains to review. |
| `/privacy` | Implemented UI | Preserve policy; no invented legal changes. |
| `/terms` | Implemented UI | Preserve existing terms. |
| `/refund-policy` | Implemented UI | Preserve existing policy. |
| `/cancellation-policy` | Implemented UI | Preserve existing policy. |
| `/contact` | Partial | Form opens WhatsApp, not a server support ticket; legacy contact addresses require confirmation before replacement. |
| `/login` | API-dependent, demo-supported | Existing owner authentication; demo credentials fill then normal login. |
| `/register` | API-dependent | Owner account registration; restaurant contact requirements are in subsequent restaurant setup. |
| `/verify-email` | API-dependent | Owner verification resend; real email delivery unverified. |
| `/email-verified` | Implemented UI | Confirmation page is not itself verification proof. |
| `/forgot-password` | API-dependent | Owner reset request. |
| `/reset-password` | API-dependent | Owner reset confirmation. |
| `/dashboard` | API-dependent, demo-supported | 24 existing operational tabs preserved within the new shell. |
| `/kitchen` | API-dependent, demo-supported | Shared kitchen board and status operations. |
| `/menu` | API-dependent, demo-supported | Public digital menu. |
| `/menu/:tableId` | API-dependent, demo-supported | Table-specific ordering context. |
| `/nearby` | API-dependent, demo-supported | Map, location, cuisine/service filtering, favourites and sorting. |
| `/pickup` | API-dependent, demo-supported | Login-required pickup, scheduling and payment choice. |
| `/delivery` | API-dependent, demo-supported | Address, quote, scheduling and payment choice. |
| `/checkout` | Dispatcher | Uses restaurant-scoped cart to select pickup/delivery; dine-in returns to menu. |
| `/track/:orderId` | API-dependent, demo-supported | Order stages, map, handover and payment retry. |
| `/catering/:restaurantId` | API-dependent, demo-supported | Separate packages and scheduled enquiry flow. |
| `/catering/enquiry/:enquiryId` | API-dependent, demo-supported | Enquiry readback/polling; honest server-pending state. |
| `/profile` | Partial, device-local | Older local profile; distinct from permanent customer account. |
| `/account` | API-dependent, demo-supported | Active tracking, history, addresses, profile, password change. |
| `/account/login` | API-dependent, demo-supported | Password login, registration, activation and forgot password. |
| `/account/reset-password` | API-dependent | Permanent-account password reset. |
| `/staff` | API-dependent | Staff identity and role-specific workspace. |
| `/staff/deliveries` | API-dependent | Delivery assignments, status and location updates. |
| `/pricing` | API-dependent, fallback presentation | Existing subscription checkout. Historical fallback plans must not be presented as confirmed current prices in the finance slice. |
| `/payment-success` | UI and API-dependent | Subscription next steps; route name is not settlement proof. |
| `/payment-failure` | Implemented UI | Existing failure/retry guidance. |
| `/unsubscribe/:token` | API-dependent | Consent-aware unsubscribe workflow. |
| `/dev/flow-tester` | Demo | Development simulator, not production evidence. |
| `*` | Implemented UI | Not-found page. |

## Restaurant portal inventory

All keys below remain addressable at `/dashboard?tab=<key>`.

| Group | Existing keys | Classification |
|---|---|---|
| Overview | `overview`, `analytics` | Widget and BI screens; API-dependent with demo coverage. Analytics branch selection is not passed into the shown analytics fetch. |
| Operations | `orders`, `kitchen`, `partners`, `delivery` | Orders, kitchen, own-rider management, service-area settings. No complete Porter dispatch console. |
| Menu & Ordering | `menu`, `qr`, `recipes` | Categories/items, tables and QR, ingredient recipes. Recipes use the deferred contract. |
| Inventory | `inventory` | Stock, history, purchases and reservations; branch-aware. |
| Business | `branches`, `staff`, `restaurant`, `location` | Branch overrides, staff/activity, settings and map. Branch APIs may be unavailable on live server. |
| Marketing | `coupons`, `marketing`, `reviews`, `notifications` | Promotions/consent, reviews, notifications/preferences. Deferred and demo-backed capabilities. |
| Finance | `payments`, `payment-history`, `refunds`, `receipts`, `subscription`, `reports` | Existing payment/subscription separation and export/scheduled reports. API-dependent. |

Source: `src/App.tsx`, `src/pages/DashboardPage.tsx` and its imported managers; `src/lib/api/planned.ts`, `src/lib/api/catering.ts`, `src/lib/demo/owner/install.ts`, `src/lib/orderPayment.ts`.

## Gaps against the master context

1. **Missing:** platform administration in the React route tree. No fake admin area is added. A separate server admin, if any, has not been inspected.
2. **Missing:** owner-side catering package/enquiry management; customer catering already has a separate contract.
3. **Partial:** delivery settings and own-rider assignment exist, but Porter selection, ready-triggered booking, quote/failure/manual fallback and distinct delivery lifecycle need a vertical slice.
4. **Partial:** public branding remains in some existing informational and secondary-auth pages. Core navigation, owner sign-in/registration and head metadata are migrated in this delivery. Contact email addresses are retained rather than fabricated.
5. **Partial:** home still contains QR-centric marketing and fallback plan proposals. Stage 4 must replace positioning while preserving discovery/location/service controls; the finance slice must distinguish server plans from examples.
6. **Partial:** profile is split between device-local `/profile` and permanent `/account`; preserve compatibility and consolidate deliberately later.
7. **Partial:** branch filtering outside inventory/recipes is not globally established. Header branch control is shown only on those screens so it does not promise unsupported filtering.
8. **Needs server:** real activation emails, real payment settlement, production handover and live synchronisation cannot be claimed from demo tests.
9. **Needs isolation regression:** unsubscribe interception selects paths beyond the demo-token predicate; review with a targeted service-level reproduction in the marketing slice before changing behavior.

## Preserved integration boundaries

- Existing API configuration remains unchanged. Current clients default to `api.orbitdine.com` and accept `VITE_API_BASE_URL`; public brand config is not used for API routing.
- Existing technical names and local storage keys are unchanged, including owner and customer session separation.
- Deferred endpoints retain `NotAvailableYet` on 404/405/501 and `ServerPending`; never replace real-account errors with demo records.
- Browser-only demo remains behind `DEMO_ENABLED`; this delivery adds no service interception or fabricated records.
- Razorpay order amounts/signature verification remain server-authoritative through `orderPayment.ts`; subscriptions remain separate.
- Catering keeps its package/enquiry contract; working-hour normalization, order status mapping, stock/pricing rules and KDS history are unchanged.

## First delivery: Stages 1–2 plus portal shell

- Central identity config and temporary replaceable wordmark.
- Neutral backgrounds, orange actions and soft green secondary tokens; existing Plus Jakarta Sans retained. Font loaded in the document head instead of CSS remote import.
- Grouped, collapsible restaurant sidebar; mobile drawer with the same 24 destinations; persistent tab URLs.
- Restaurant header with contextual screen name, search, notifications, theme and account/subscription/logout menu; branch control only where supported.
- Diner navigation for discovery, nearby, orders, account and a nonempty shared-cart link; mobile bottom navigation and safe-area spacing.
- Reuse existing Button, Tooltip, Sheet, DropdownMenu, BranchSelector, GlobalSearch, EmptyState, ErrorState, ServerPending and ConfirmDialog rather than invent duplicate UI systems.
- Admin shell intentionally not fabricated because no existing admin screens were found.

## Verification

- Existing regression suite: **9 files, 55 tests passed** after the initial shell/brand changes. Covers stock, prices, working hours, demo ordering, shared status, passwords/payments and discovery rules.
- Browser results are recorded in `docs/ORBITDINE_STAGE_1_2.md` once the final walkthrough is complete.
- No live-server authentication, email, payment, Porter, domain migration or admin claim is made.

## Remaining execution order

Stage 3: operational overview → delivery/Porter simulation → owner catering → remaining inventory/staff/marketing/report gaps. Stage 4: discovery-first diner home and full journeys. Stage 5: admin only once its authoritative capability is established. Stage 6: complete acceptance walkthroughs. Each vertical slice preserves the app and reports its evidence.
