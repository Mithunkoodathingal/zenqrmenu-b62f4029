# Git Cleanup and Functionality Regression Investigation

## Findings (checked this turn)

1. **Nothing was lost in the project.** Comparing the last feature commit before the migration (`8f3959a`) with today (`36cef1c`): only 14 files changed, all one-line API address swaps to `https://api.orbitdine.com`. The only file removed is `.env`, which was deliberately untracked. Every folder in the addendum list (customer, delivery, qr, dashboard, inventory, staff, maps, menu, orders, `lib/demo`, `featureFlags`, `fulfillment`, `geocoding`, `qrUrls`, `deliveryEngine`, `orderApi`, `restaurantApi`) is present.
2. **`git clean -fd` only touched your local computer's folder.** It deleted untracked copies there before `origin/main` was checked out; the checkout then restored the committed versions. GitHub `main` contains the latest frontend (it is the same history as here, including the OrbitDine change).
3. **Nearby search, Pickup, Delivery, Catering still work.** In the preview, `/nearby` shows Pickup, Delivery and Catering tabs with Kozhikode demo restaurants on the map. The route is still in the app, and the delivery/pickup feature flags are on.
4. **Why it looks gone:** the home page diner card never had a labelled "Find nearby restaurants" button. It only has an "Enter your area or city" box with an arrow, and no "use my location" or service choice. That makes it easy to miss. If your live site (api.orbitdine.com hosting) shows less than this, it is running an older build and needs to be rebuilt from `main`.
5. Leftover old-domain text exists only in contact email addresses (`hello@zenqrmenu.com`). There is no API address with the old domain.

## Proposed changes (no Git operations)

1. **Home diner card, made explicit:**
   - Heading text "Find nearby restaurants".
   - Pickup / Delivery / Catering choice chips (orange theme), passed to `/nearby?mode=...`.
   - Area/city box plus a labelled "Find restaurants" button.
   - "Use my current location" button (asks the browser for permission, then opens nearby search with coordinates).
2. **Nearby page:** read `mode` and `lat/lng` from the link so the chosen tab and location are preselected. Fall back to the current behaviour when they are missing.
3. Navbar: add a "Find restaurants" link for diners.
4. Optionally replace `hello@zenqrmenu.com` with the OrbitDine contact email if you give it to me.
5. Verify in the browser: home, then each mode, then nearby with pins, then a demo restaurant menu, then pickup checkout.

Priority 2 items (category editing, QR, kitchen sync, images) come after this, as a separate step.

## Backend dependencies remaining
Real nearby results, catering orders and live hours still need the server (`/nearby` endpoint, restaurant coordinates). The demo data covers them until then.
