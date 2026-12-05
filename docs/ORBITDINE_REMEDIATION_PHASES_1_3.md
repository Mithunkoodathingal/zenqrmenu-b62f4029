# OrbitDine remediation — Phases 1–3 (and early Phase 8)

## Phase 1 — audit and inventory (verified against source, Dec 2026)
- Server callers: 35 files use the shared axios client (`src/api/client.ts`, synchronized refresh lock already present: one in-flight refresh, 401/403 ends session, network errors keep it). 12 files still build URLs from `VITE_API_BASE_URL` directly and 22 files call `fetch` (legacy `src/lib/*Api.ts`, `auth.ts`, `GoogleSignInButton`). These are the Phase 4 consolidation targets; they work today and were not moved in this round to avoid breaking owner flows.
- Diner tokens: `zen_customer_session`; owner tokens: `zen_access_token`/`zen_refresh_token`/`zen_user`. Kept separate.
- Demo layer: `src/lib/demo/` (diner, Kozhikode discovery, owner in-browser server, dispatch, catering). Previously always on via a constant.
- Pending server features (shown as "not available yet" for real accounts): owner catering packages/enquiries, live Porter dispatch, diner receipts.
- Old brand: ~46 translation strings and several pages still mention ZenQRMenu/zenqrmenu (many are demo emails, which must stay). Sitemap and robots now use https://orbitdine.com.

## Phase 2 — Django Admin demo switches (server draft, `OrbitDine_Backend_Stage5.zip`)
- New app `platform_settings`: singleton `PlatformRuntimeSettings` (master, diner, restaurant, discovery; all on in the first migration), superuser-only admin, cannot be deleted.
- `GET /api/public/runtime-config/` — public, read-only (writes return 405, even for admins), returns only the four switches, cached 30 s and cleared on save. Global DRF defaults unchanged.
- 144 server tests pass (7 new + contract list).

## Phase 3 — website follows the switches
- `src/lib/runtimeConfig.ts` loads the settings before the app renders and before any demo interception installs.
- Published site: if the settings cannot be read, demo stays off. Preview/dev only: falls back to on (`VITE_DEMO_MODE=off` disables).
- Each switch hides its demo sign-in hints and stops its simulated data; leftover demo sessions are signed out; real sessions untouched.

## Deployment
1. Deploy the Stage 5 server ZIP, run `python manage.py migrate`.
2. Admin → Platform settings → Runtime settings to switch demos.
3. Until then the published website shows no demo features.

## Next
Phase 4 (move the 12 direct callers onto the shared client, customer token refresh), Phase 5 endpoint alignment, Phase 6–7 flow verification, rest of Phase 8 text cleanup, Phase 9 full test/deploy notes.
