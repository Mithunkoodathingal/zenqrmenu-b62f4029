<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## OrbitDine demo
- The app is the live orbitdine.com code ported into src/live (imports via `@live/`), loaded browser-only through src/lib/live-pages.tsx; each src/routes file only renders a `LivePage`. Why: keeps the live code unchanged so the demo can become the live site.
- Pages call the real OrbitDine API layer with real endpoints and payloads; dummy data comes only from the in-browser demo server (src/live/lib/demo). `VITE_DEMO_MODE` (anything but "off") forces it on and no request reaches the real API. Why: going live = set `VITE_DEMO_MODE=off` and `VITE_API_BASE_URL`.
- Payments (Razorpay) and Google sign-in are simulated only in demo mode; the real code paths stay intact behind `DEMO_FORCED`. Why: no real charges or sign-ins from the portfolio.
- src/live keeps its original relaxed tsconfig (src/live/tsconfig.json) and is excluded from the strict root typecheck. Why: ported code was written for it.
- src/live/router-compat.tsx and helmet-compat.tsx adapt the ported pages' router and head APIs to TanStack Router. Why: no react-router on this stack.
- No references to the site builder anywhere in visible content, metadata or favicon. Why: user requirement.
- Logistics money rules (pricing, wallet, credit, booking, settlement) live only in src/live/lib/demo/logistics/engine.ts as pure functions in integer paise; screens call src/live/lib/api/logistics.ts endpoints (contract: docs/logistics-api.md). Why: one tested reference the Django service can copy at go-live.
- The Super Admin console is /admin with a demo-only sign-in. Why: the live site has no admin role yet; replace with real admin auth at go-live.

- Subscription prices, features, limits, trial settings and calendar billing rules live in src/live/lib/subscriptions/model.ts; UI calls subscriptionCenterApi and demo responses live in src/live/lib/demo/subscriptions. Why: one tested policy layer and a replaceable Django contract without duplicating billing logic.
- New subscription mutations are blocked outside demo mode until Django implements verified billing; existing payment endpoints and Razorpay integration remain intact. Why: simulated outcomes must never grant live access.
- Staff role tabs, landing pages and write permissions live only in src/live/lib/staffAccess.ts; the dashboard, sign-in and demo server all read it (contract: docs/staff-branch-access.md). Why: one tested rule set that Django must mirror.
- Portal lists are branch-scoped through src/live/lib/branchScope.ts (a `branch` query on portal GETs), never by filtering in components; staff are locked to their branch by the server. Why: one mechanism, enforced server-side.
- The code that completes a pickup or delivery comes from `handoverFor` (Porter's OTP while its booking is live, else OrbitDine's); no screen marks an order delivered without it. Why: proof of handover.
- Cuisine normalization lives in the dependency-free restaurantCuisines helper, re-exported from restaurantApi and applied at public-menu data and rendering boundaries. Why: saved string cuisines must not crash menus, and demo routes must not import their own API adapter.
