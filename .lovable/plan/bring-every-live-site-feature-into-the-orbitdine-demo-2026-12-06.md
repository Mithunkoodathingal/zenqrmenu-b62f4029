# Bring every live-site feature into the OrbitDine demo

The uploaded live site has 37 pages, a 24-tab restaurant dashboard, staff and kitchen apps, customer accounts and a built-in demo mode. The demo will gain all of them, keep its current warm orange look, and still never contact a real server.

## How "keep the API endpoints" and "no backend" fit together

The live code calls real addresses such as `/api/login/`, `/menu/api/orders/` and `/api/staff/<id>/`. Those addresses stay exactly as written in the code. A built-in demo server inside the browser answers every one of them with made-up data, so nothing ever leaves the visitor's device. The live site already has this demo server for its demo owner account; it will be switched on for every visitor and widened to cover every endpoint.

```text
page -> live-site API code (same endpoints) -> in-browser demo server -> dummy data
                                              (no request reaches any server)
```

## Ready to go live later

This demo will later become the real site, so every screen talks to the real endpoints with the real request and response shapes, sign-in tokens, uploads and error messages. One setting switches the in-browser demo server off and points the app at the real server, with no page rewritten.

```text
Demo now:  page -> real API code -> in-browser demo server -> dummy data
Live later: page -> real API code -> real OrbitDine server
```

Going live then needs only: the real server address, payment and Google sign-in keys, and turning the demo setting off.

## What visitors will get

Public pages:
- Home, About, Features, Pricing, Contact, Privacy, Terms, Refund and Cancellation policies, Not found
- Nearby restaurants with map, location, cuisine and service filters, favourites and sorting
- Restaurant profile, digital menu, table menu (`/menu/:tableId`)
- Pickup, Delivery (address, delivery quote, scheduling, payment choice) and Checkout
- Catering packages and enquiry flow with enquiry status page
- Order tracking with stages, rider map and payment retry
- Payment success and failure pages (simulated payment, no Razorpay charge)
- Unsubscribe page

Accounts (demo logins, prefilled):
- Restaurant owner: login, register, verify email, email verified, forgot and reset password
- Customer: login, sign-up, account page (active orders, history, saved addresses, profile, change password), reset password, profile
- Google sign-in button shown, but it signs in a demo customer

Restaurant dashboard (`/dashboard?tab=...`), all 24 tabs from the live site with their inner tools: analytics and BI charts with exports, orders, kitchen, delivery partners and dispatch, delivery zones, menu manager with AI menu import (simulated), QR designer and service QR hub, recipes, inventory with history and purchases, branches with branch selector, staff with shifts and roles, restaurant settings and working hours, location, coupons, marketing, reviews, notifications, payment settings and history, refunds, receipts, subscription, reports, plus onboarding wizard and premium gates.

Staff apps: `/kitchen` board, `/staff` workspace, `/staff/deliveries` rider app with status updates.

Extras: dark/light theme switch, language switcher, global search, offline banner, flow tester page.

The current `/portal`, `/cart`, `/orders` and `/dine-in` addresses will forward to their new equivalents so old links keep working.

## Look and branding

- Every screen restyled to the current demo's colours, fonts and rounded cards; the live site's palette is not used.
- All builder references stripped from code, comments shown to users, metadata, icons and the `llms.txt`/manifest files.
- Names, phone numbers, addresses, prices and reviews are fictional (Kozhikode restaurants already in the demo).
- Changes persist only in the visitor's browser and can be reset with a "Reset demo" button.

## Build order

1. Move the live code's shared pieces in: API layer (endpoints unchanged), helpers, hooks, UI kit, demo server.
2. Force the demo server on for all requests and make it refuse to fall through to the network; fill dummy responses for every endpoint that lacks one.
3. Rebuild pages as routes in this app, starting with public and customer flows, then accounts, dashboard, staff apps.
4. Apply the demo theme everywhere, then remove builder references.
5. Click through every page and dashboard tab in a browser and check no network request leaves the app.

## Technical details

- Source is React Router + Vite (~350 files); target is TanStack Start. Each `src/pages/*` becomes a file route; `useNavigate`/`Link`/`useParams` are converted; browser-only code (maps, localStorage, QR libs) guarded for server rendering.
- `src/lib/demo/owner/install.ts` adapter installed for both axios and `window.fetch`; `wants()` returns true while `VITE_DEMO_MODE` is not "false" (default on); unknown routes return a stub 200 plus a console warning, never a real fetch. `VITE_API_BASE_URL` default kept as text only.
- New dependencies from the source (axios, leaflet/map, qr styling, charts, i18n) added; TanStack versions stay as pinned.
- Existing `demo-data.ts` restaurants seed the demo DB so current content is kept; existing portal tests are rewritten against the new stores.
- Live-site Razorpay, Google OAuth and email calls are replaced by simulated success flows.
- Size: this is a large port and will be done over several steps; the roadmap file will track which pages are done.
