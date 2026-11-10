# Plan: Recover check, map fix, demo ordering, catering, kitchen status sync

No server changes and no destructive Git commands. The `api.orbitdine.com` address stays as it is.

## 0. Git cleanup investigation (done, report only)
- I compared the last feature commit before the migration (`8f3959a`) with today. Only 14 one-line API-address changes differ. `.env` was the only file removed, and it was untracked on purpose. Every folder named in the addendum still exists.
- `git clean -fd` only deleted untracked copies on your own computer. The checkout then restored them from GitHub `main`, which has the full, up-to-date frontend.
- Your production screenshots show nearby search, the map, the Pickup/Delivery/Catering tabs and checkout. Nothing was lost. The home page just doesn't label "Find nearby restaurants" clearly (see step 1).

## 1. Make "Find nearby restaurants" obvious on the home page
- Diner card: add a "Find nearby restaurants" heading, Pickup / Delivery / Catering chips, a labelled Find button and a "Use my current location" button.
- Nearby page: preselect the chosen mode and location from the link.
- Navbar: add a "Find restaurants" link.

## 2. Map covering the Delivery details popup
- Likely cause: the map's internal layers have high stacking values and sit in the page's top-level layer order, so they paint above the dialog. Pins and popups then show through it. The popup inside the dialog may also not resize correctly after opening.
- Fix:
  - Put each map in its own contained layer (no arbitrary high values) and clip it to its rounded box.
  - Recalculate the map size when a dialog opens.
  - Keep marker popups inside the map.
  - Close the nearby-page popup when the Delivery details dialog opens.
- Check on desktop, tablet and mobile: dialog fully usable, zoom buttons inside the map, selecting an address updates the form.

## 3. Demo diner can't place pickup/delivery orders
- Seen: the order at restaurant 1 ("Paragon", a real restaurant) fails with "Sign in to place pickup or delivery orders." That exact text comes from the in-browser demo answering layer. My first step is to trace why it runs for this order and why it finds no signed-in email. It may be a real restaurant ID, an owner/diner session mix-up, or a lost email on the demo session.
- Fix based on what the trace shows:
  - **Demo restaurants:** pickup and delivery work end to end (confirmation, then tracking), clearly labelled "Test order". No real payment and no delivery booking.
  - **Real restaurants with the demo diner:** never sent to the real server with a fake token. Show a clear note instead: "Demo account can order only at demo restaurants. Sign in with a real account to order here." This avoids faking a production order.
- Add a test for both cases.

## 3b. Live tracking on the account page
- Seen: demo order #DEMO-101 has a tracking page with a map, but My account > Order history lists only the old completed order (#9900001). The new order is missing.
- Fix:
  - List every order, demo and real, in Order history.
  - Add an "Active orders" card at the top of the account page with live status steps and a map (restaurant, rider, delivery address).
  - The card refreshes on its own and links to the full tracking page.
- The card stays until the order is marked **Delivered after the handover code is confirmed** (for pickup: collected with the code). Cancelled orders drop off. A plain "Ready" or "Out for delivery" status does not remove it.
- Demo: the rider confirms the demo code, then the card disappears and the order moves to history as Delivered.

## 4. Catering as its own experience
- Today `?service=catering` shows only a "not available on server" card.
- Build a separate catering flow:
  - Restaurant header, a grid of catering packages (details, price, serves N), quantities.
  - Event date and time, guest count, venue address and contact, special instructions, price summary, then enquiry submission.
- Demo restaurants get sample packages and a working, labelled test enquiry with a status page.
- Real restaurants: the screens load packages from the planned server address and show "not available yet on server". No invented success.
- Write the server contract in `src/lib/api/` and in the report:
  - Endpoints: `GET /restaurants/{id}/catering-packages/` and `POST /catering/enquiries/`.
  - Payload and response fields.
  - Statuses: requested, quoted, confirmed, preparing, completed, cancelled.

## 5. Kitchen status not reaching the dine-in menu
- Known so far: the menu checks for updates every 4 seconds. The root cause is not confirmed yet.
- First step: reproduce with the demo owner plus a table order. Compare the order IDs and status field the menu checks with what the dashboard updates (for example the receipt ID vs the order ID, or an unrecognised status label like `in_progress`/`preparing`). Also check whether stored local orders overwrite fresher server data.
- Then fix:
  - One shared status mapping with dine-in wording.
  - Track each order by its own ID.
  - Keep the last known status on network errors.
  - Pause checks while the tab is hidden.
- Add tests for the mapping and for multiple orders.

## 6. Verify and report
- Browser runs: home, then nearby, then the map dialog at three sizes. Demo pickup and delivery, then tracking. Catering demo enquiry. Table order, then status changes in the dashboard, then the menu updating automatically.
- Report in the required format (root cause, files, APIs, before/after, tests, classification, backend needs). It will include the "Git Cleanup and Functionality Regression Investigation" section.
- Production checks on orbitdine.com need you to deploy the reviewed build. I will not deploy.

## Remaining server needs
- Catering endpoints.
- Real-account pickup/delivery testing on production.
- Live nearby results and restaurant coordinates.
- Optional: a WebSocket for order status (polling is used meanwhile).
