# OrbitDine — Render Static Site deployment

This source is configured for TanStack Start SPA mode. The browser serves the app shell and performs routing/data loading client-side; business data and authentication continue to use the external Django API (`VITE_API_BASE_URL`).

## Render Static Site settings

- **Service type:** Static Site (keep the existing service; do not create a Web Service)
- **Build command:** `npm ci && npm run build`
- **Publish directory:** `.output/public`

The build should create `.output/public/index.html` as the SPA shell, plus the static assets. Do not use `dist` for this project.

## Required rewrite

In the existing Render Static Site dashboard, open **Redirects/Rewrites** and add:

- **Source:** `/*`
- **Destination:** `/index.html`
- **Action:** `Rewrite`

This lets TanStack Router handle direct visits and refreshes on routes such as `/dashboard`, `/login`, and `/restaurants/...`. Existing static files are served normally; unmatched paths are rewritten to the app shell.

## Build-time environment variables

Set these in the Static Site's Environment settings before deploying. Values are embedded at build time, so changing them requires a new deploy.

- `VITE_API_BASE_URL=https://api.orbitdine.com`
- Keep the current `VITE_DEMO_MODE` value intentionally: use `off` only when you want the real Django-backed production mode; any other/missing value forces the browser demo mode in this source.
- Keep the existing Google Client ID configuration as currently used by the app. The Google Client ID is public browser configuration, not a secret.

Do not put Django secrets, Google client secrets, Razorpay secrets, or other private credentials in VITE_ variables.

## Important limitations

- SPA mode does not run the TanStack Start server renderer on each request. The first HTML response is a shell; page content is rendered after JavaScript loads.
- Public marketing pages may have weaker first-response SEO/social previews than SSR/prerendered HTML. Consider prerendering selected public pages separately if SEO becomes important.
- The Django backend remains responsible for authentication, authorization, payments, subscription entitlements, and all trusted business rules. Frontend feature gates are not security controls.
- Any future TanStack server functions or server routes would require an external server/runtime or must be moved behind the Django API before remaining fully static.

## Verification after deployment

1. Confirm the build output contains `.output/public/index.html` and `.output/public/assets/`.
2. Open `/`, `/login`, `/dashboard`, and refresh `/dashboard` directly.
3. Check browser Network requests: API calls should go to `https://api.orbitdine.com` in production.
4. Test Google sign-in, email/password login, restaurant dashboard, subscription page, and a public restaurant/menu route.
