# ZenQRMenu — Payments, Delivery, Pickup & Premium Gating Integration

This is a very large frontend extension. To keep quality high and avoid breaking existing flows, I'll ship it in **6 phased milestones**. Each phase is independently shippable, uses the existing theme/components, and only extends what's already there.

Before I start, I need a few decisions from you (I'll ask them right after you approve this plan).

---

## Phase 1 — Foundations (shared building blocks)

Everything else depends on these.

- **Feature-gating hook** `usePremium()` reading `useSubscription()` → `<PremiumGate>` wrapper + upgrade dialog reused everywhere.
- **Reusable primitives** under `src/components/common/`:
  - `StatusBadge` (payment / refund / order variants with the exact statuses you listed)
  - `DataTable` (filter + pagination wrapper around existing shadcn table)
  - `ConfirmDialog`, `SectionCard`, `StatCard`, `EmptyState`, `LoadingSkeleton`
- **Map component** `<RestaurantMap>` in `src/components/maps/` (Leaflet + OpenStreetMap — no API key needed; Google Maps optional later if you want). Supports markers, radius circles, drag, search (Nominatim), reverse geocode, "Use current location".
- **API layer** under `src/lib/api/` split by domain: `payments.ts`, `receipts.ts`, `refunds.ts`, `delivery.ts`, `deliveryPartners.ts`, `otp.ts`, `analytics.ts`, `reconciliation.ts`. Each mirrors backend endpoints. React Query hooks in `src/hooks/`.

## Phase 2 — Restaurant Configuration (owner side)

Extends existing `RestaurantSettings.tsx`. New tabs inside the same page:

1. **Location** — map picker, address search, reverse geocode, auto-fill city/state/country/pincode, `phone_country_code` selector (preset list + "Custom").
2. **Delivery & Pickup** — toggles for Delivery / Pickup / Dine-in payments; sliders for max radius, free radius; inputs for per-km charge, minimum order, avg prep time. Live map preview with green (free) + orange (max) circles that update as you drag sliders.
3. **Payment Settings** — already exists; keep as-is, just move under the same "Restaurant Settings" umbrella nav.

Premium-gated: Delivery / Pickup toggles disabled on Free plan with inline "Upgrade" CTA.

## Phase 3 — Customer Ordering (Dine-in / Pickup / Delivery)

- **Three QR types + routes**: `/menu/dinein/:tableId`, `/menu/pickup/:restaurantId`, `/menu/delivery/:restaurantId`. Existing `/menu/:tableId` stays as dine-in alias for back-compat.
- **Pickup flow**: time-slot picker (respects restaurant open hours), customer name/phone, pickup instructions.
- **Delivery flow**: address map picker + "Use Current Location", instructions, phone. Calls Nearby Restaurants API → live "🟢 Inside / 🔴 Outside" badge, distance, delivery charge, free-delivery-remaining, ETA. **Place Order disabled when outside radius or below minimum order.**
- **Delivery quote card** on checkout: subtotal, delivery, tax, discount, packing, tip, grand total, currency symbol from API.
- **Nearby Restaurants** page (customer-facing): sort by nearest / inside radius / fastest / rated; card shows distance, free radius, pickup/delivery availability, prep time.

## Phase 4 — Payment + OTP + Receipt Flow

Only triggered for Pickup/Delivery (and Dine-in **only if** `accept_dinein_payment` is enabled — default false).

1. **Checkout** → Create Razorpay Order → launch Razorpay checkout (existing `razorpay.ts`, extended to use per-restaurant key from Payment Settings response).
2. **Verify Payment** → success/failure screens.
3. **OTP screen** (Pickup/Delivery only): Generate OTP, countdown, Resend after expiry, Verify.
4. **Receipt Center** (dashboard order detail): Preview modal (HTML), Download PDF, **Print** (window.print on preview / PDF), Email, WhatsApp. Shows invoice #, receipt #, download count, email status, WhatsApp status, generated at, printed flag.
5. **Complete Order** button on dashboard, enabled only when payment verified + OTP verified (skip OTP requirement for Dine-in).

## Phase 5 — Dashboard: Orders, Refunds, History, Reconciliation, Delivery Partners

- **Orders view** upgraded: color-coded badges for Dine-in / Pickup / Delivery, OTP status column, payment status column. Kitchen Display split into three columns (Dine-in / Pickup / Delivery) each with type-appropriate fields.
- **QR Management**: three tabs — Dine-in (per table), Pickup, Delivery. Preview + Download PNG/SVG/PDF + Print.
- **Refund Center**: dialog with paid / already refunded / remaining; partial + full; refund history + status timeline.
- **Payment History** page: filters (status, gateway, method, customer, date, table), reusable DataTable, row actions (View, Receipt, Refund, Reconcile). Payment Details drawer shows gateway IDs, gateway response, timestamps, receipt, refunds, audit logs.
- **Reconciliation** admin section: "Reconcile Payment" button, shows gateway vs local status, differences, auto-fix result.
- **Delivery Partners** module: list, add/edit/delete, assign to order, availability toggle, per-partner details (photo, phone, vehicle, rating, today's deliveries).
- **Live Delivery Tracking**: when browser Geolocation available on the partner's device (partner PWA view at `/partner/:token`), pushes location; customer + restaurant see live marker with route + ETA. Uses polling (fallback) or a simple WebSocket if backend exposes one — needs a decision.

## Phase 6 — Analytics & Reports

- **Payment Analytics cards**: today/monthly sales, pending payments, refund amount, success rate, AOV, total orders, orders by type.
- **Delivery Analytics cards**: avg delivery time, avg distance, today's deliveries, delivery revenue, free vs chargeable, top partner.
- **Charts** (Recharts, already in project): daily sales, monthly sales, payment methods, refund summary, tax summary, top customers, top items, delivery distribution.
- **Export**: CSV, Excel (SheetJS), PDF.

---

## Non-goals / things I will NOT touch

- Existing landing / marketing pages, existing dine-in flow behavior, existing menu CRUD, existing theme tokens, existing navbar structure. New features slot into the existing dashboard sidebar (Manage Menu / View Order / Generate QR / Payment Settings / **+ Delivery / + Payments / + Analytics**).

## Technical notes

- **Maps**: Leaflet + react-leaflet + OSM tiles + Nominatim for geocoding (free, no key). If you'd rather use Google Maps, that's a connector setup — say the word.
- **Live tracking**: default to 10s polling of a partner-location endpoint. WebSocket only if backend supports it.
- **Premium gating**: driven entirely by `GET /menu/api/subscription/` — no hardcoded plan names beyond `"free"` vs anything else.
- **Backend endpoint list**: I'll assume the endpoint shapes described in your prompt. Anywhere the exact path/payload isn't unambiguous, I'll add a `TODO(backend-contract)` comment and use a sensible default that's easy to swap.

---

## Questions I need answered before I start Phase 1

1. **Maps provider** — Leaflet + OSM (free, works today) or Google Maps (needs the Google Maps connector connected)?
2. **Live delivery tracking transport** — polling (works with any REST backend) or does your backend already expose a WebSocket / SSE channel?
3. **Backend endpoint contract** — do you have an OpenAPI/Swagger doc or a URL list for the new payment/delivery/receipt/refund/OTP/partner/analytics endpoints? If yes, share it; if no, I'll infer from your prompt and mark inferred paths.
4. **Ship order** — start with Phase 1 + 2 (Foundations + Restaurant Config incl. location & delivery zones) as the first delivery? That unblocks everything else and is visible immediately.

Once you answer, I'll implement Phase 1 + 2 in the next turn.
