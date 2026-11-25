# OrbitDine frontend transformation

Rebrand ZenQRMenu as OrbitDine and reorganise the app into three clear areas: a restaurant portal, a diner app and platform admin. QR menus stay in the app but become one feature among many. The work happens in stages, and the app keeps working after each one. Server code is not changed.

## Ground rules (taken from your brief and earlier decisions)
- No backend changes. API paths and technical names stay as they are, even where the public name changes.
- Sample data lives only in the existing demo layer. It is clearly labelled "Demo", and it never overrides a real restaurant's data. If a real restaurant uses a feature the server doesn't support yet, the screen says "not available on the server yet" instead of showing made-up data.
- Everything that already works is kept: password sign-in for diners, online/cash payment, handover codes, kitchen display history, catering contract and order-status mapping.
- Porter is simulated only and labelled as a simulation. No real Porter calls are made.

## Stage 1 — Audit (first deliverable)
- A report covering all 37 current pages and routes. Each feature is marked as Working, Partial, Broken, Missing, Demo-only or Needs server.
- The report is compared against the OrbitDine master context.
- It also lists the server connections that must be preserved.

## Stage 2 — Brand and shared building blocks
- One central OrbitDine wordmark and logo slot, a refreshed colour/type system, and the page title and description.
- Shared layouts:
  - Portal: collapsible sidebar, top bar, branch picker, notifications and account menu.
  - Diner: top navigation and mobile bottom navigation.
  - Admin: its own layout.
- Shared loading, empty, error/retry and confirmation states.

## Stage 3 — Restaurant portal
- Sidebar sections: Overview, Operations, Menu & Ordering, Inventory, Business, Marketing, Finance and Settings.
- The dashboard focuses on operations: orders waiting, cooking, ready, active deliveries, catering, today's sales (marked demo), low stock, reviews and quick actions.
- Delivery management:
  - Choose own rider or Porter.
  - The Porter quote and booking start when food is ready.
  - If Porter fails, the order falls back to manual assignment.
  - Charge breakdown and status timeline, with the delivery status kept separate from kitchen status.
- Tables & QR gets separate QR codes for dine-in tables, pickup and delivery.
- Staff roles (owner, manager, chef, cashier, waiter, delivery manager, inventory manager) change which navigation items each role sees.
- Marketing: coupons, campaigns and bulk email with preview, confirmation and opt-out safeguards.
- Notification centre, reports with filters and export, and scheduled reports.

## Stage 4 — Diner app
- A discovery-first homepage: search, cuisines, featured and nearby restaurants.
- Restaurant profile with reviews shown prominently, then menu, cart and checkout.
- Dine-in, pickup, delivery and catering stay as four separate journeys.
- Tracking with the handover code.
- Account pages: orders, addresses and password.

## Stage 5 — Platform admin
- Reorganise the existing admin screens: restaurants, diners, subscriptions, payments and settings.
- Areas with no server support show honest pending states.

## Stage 6 — Verification
- Browser walkthroughs of each journey at desktop and phone sizes.
- The existing tests stay green, and new tests cover the delivery fallback rule and role-based navigation.
- A report after each stage: what changed, what was kept, what was tested and the known limits.

## Technical notes
- Stay on React + Vite with the existing service files in `src/lib`. New demo services (delivery/Porter, staff roles, notifications, campaigns, reports) go under `src/lib/demo/` behind `DEMO_ENABLED`.
- Real-server calls go through `planned.ts` (`NotAvailableYet` → `ServerPending`).
- Brand name, logo and colours come from one config file plus the design tokens, so the final logo can be dropped in later.
- `AGENTS.md` and the theme memory get updated for the new brand.
- This first build covers Stages 1–2 plus the portal shell. The remaining stages follow in later steps, and you get a report after each one.
