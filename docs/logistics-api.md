# OrbitDine logistics API (planned backend contract)

The demo answers these endpoints in the browser (`src/live/lib/demo/logistics/`). The Django service must implement the same URLs, shapes and rules (`engine.ts` is the reference implementation). Request money is rupees; response money is integer paise.

## Restaurant (owner; manager read-only)
| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| GET | `/api/logistics/wallet/` | — | `{ wallet, tx[], jobs[], credit_apps[] }` for the signed-in restaurant only |
| POST | `/api/logistics/wallet/recharge/` | `{ amount, idempotency_key }` | wallet view (Razorpay order + verify in production) |
| POST | `/api/logistics/wallet/credit-applications/` | `{ amount, reason }` | credit application |
| POST | `/api/logistics/orders/{order_id}/ready/` | — | job (reserve → funding check → re-quote → Porter booking; idempotent) |
| POST | `/api/logistics/orders/{order_id}/manual/` | — | job (own-rider fallback, releases reservation) |
| POST | `/api/logistics/orders/{order_id}/cancel/` | `{ by: "customer" \| "porter" }` | job |
| POST | `/api/logistics/orders/{order_id}/advance/` | — | demo only (stands in for Porter tracking webhooks) |

## Customer
| POST | `/api/logistics/quote/` | `{ restaurant_id, distance_km, food_total }` | quote `{ id, porter_fare, fee, customer_charge, kind: live\|estimated, deliverable, reason? }` |
| GET | `/api/logistics/orders/{order_id}/public/` | — | stage, history, driver (no money internals) |

Order creation (`POST /menu/api/orders/`) gains an optional `logistics_quote_id`; the server charges exactly that quote's `customer_charge`.

## Super admin
`GET /api/admin/logistics/state/`, `PATCH .../scenarios/` (demo only), `PATCH .../pricing/`, `PUT .../rate-cards/`, `PATCH .../porter/`, `POST .../porter/recharge/`, `POST .../wallets/{rid}/adjust/` `{amount, reason}`, `POST .../wallets/{rid}/status/` `{status, reason}`, `POST .../wallets/{rid}/credit/` `{limit, expiry, status}`, `POST .../credit-applications/{id}/decide/` `{decision, limit?, expiry?, note?}`, `POST .../orders/{id}/{ready|advance|manual|cancel|transfer|settle|cod-settle}/`.

## Still needed from the backend
Porter Enterprise quote, booking, cancel and tracking webhooks (central account credentials server-side only); Razorpay wallet recharge and marketplace split settlement (Route) with settlement webhooks; persistent ledger with unique idempotency keys; super-admin role and authorization; COD collection records from riders.
