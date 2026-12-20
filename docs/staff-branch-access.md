# Staff sign-in, branch limits, handover codes, invoices and alerts

What the demo does today and what the Django service must provide at go-live. The screens call
these endpoints already; in demo mode the in-browser server (`src/live/lib/demo/owner/routes.ts`) answers them.

## Staff and rider sign-in
- Owner sets, per staff member (Staff tab): assigned branch, a 4-digit PIN and/or a password (8+ characters).
  Riders (Delivery Partners tab) get a branch and a 4-digit PIN.
- `POST /api/staff/login/` `{ identifier, secret }` — identifier is a phone number or employee ID.
  Returns `{ access, refresh, user, staff: { id, name, role, restaurant_id, branch_id, branch_name } }`.
  Riders come back with role `delivery`. 400 on a mismatch, 403 when the account is switched off.
- `GET /api/staff/me/` returns the same `staff` object for the token (owner: role `owner`, `branch_id: null`).
- Staff payloads accept `branch`, `pin`, `password`; partner payloads accept `branch`, `pin`.
  Lists return `has_pin` / `has_password` and never the secrets. The server must store hashes.
- After sign-in: riders open `/staff/deliveries`, kitchen staff `/kitchen`, everyone else the first
  dashboard tab of their role. Rules live in `src/live/lib/staffAccess.ts`.

## Roles
`src/live/lib/staffAccess.ts` lists the dashboard tabs and the write paths of each role. The demo server
refuses writes outside them with 403; Django must enforce the same server-side (the file only decides what the UI offers).

## Branch scope
- While the dashboard is open, every portal GET carries `?branch=<id>` (`src/live/lib/branchScope.ts`);
  no parameter means all branches. Applies to orders, kitchen orders, tables, reviews, staff, delivery
  partners, payment history, receipts, notifications and the overview numbers.
- For staff and riders the server ignores the parameter and uses their assigned branch.
- Tables: `POST /menu/api/tables/` accepts `branch`; table numbers are unique per branch; the public
  menu (`/menu/api/table/<id>/`) returns `branch_id` and `branch_name`.

## Reviews
- Every review belongs to the branch that served the reviewed order.
- Owner list `GET /api/reviews/?branch=` returns `branch_id`, `branch_name` per review.
- Diners: `GET /api/restaurants/<id>/reviews/?branch=<id>` returns one branch's published reviews plus
  `branch_id`, `branch_name` (main branch when no branch is named). The menu page passes the branch of the scanned table.
- `GET /api/customers/me/orders/<id>/review-eligibility/` returns `branch_id`, `branch_name`; the review
  is stored on that branch and refused from another branch's menu.

## Handover code
- OrbitDine issues a 4-digit code when a pickup or delivery order is created; the diner sees it on tracking.
- Own riders: `POST /api/delivery/assignments/<id>/delivered/` requires `{ handover_code }`; a missing or
  wrong code is a 400 and the order stays open. `my-assignments` lists only the rider's own trips and never the code.
- Porter: the OTP from Porter's booking response replaces the code as soon as the booking is accepted.
  Orders return `handover_code` and `handover_code_source` (`orbitdine` | `porter`); Porter's driver enters it in Porter's app.

## Invoice
`GET /payments/receipt/<order>/` returns the restaurant block (name, logo, phone, email, gstin, fssai_license),
the branch block (name, address, phone), itemised lines, subtotal, discount, tax, delivery fee, tip, total and payment details.

## Alerts
- `GET|PATCH /menu/api/notifications/preferences/`, `POST /menu/api/notifications/test/ { channel }`,
  `GET /menu/api/notifications/deliveries/` (sent-message log), `GET /menu/api/notifications/` (inbox).
- Demo: order events write to the inbox and the sent-message log; nothing is sent to a real inbox or phone.
- Go-live needs an email provider and a WhatsApp Business provider with approved templates.
