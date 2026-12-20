/**
 * OrbitDine logistics (central Porter Enterprise account + restaurant delivery wallets).
 * Planned endpoints — contract in docs/logistics-api.md. Money in API bodies is rupees;
 * responses carry paise (integers) for exact arithmetic.
 */
import axios from "axios";
import { http } from "@live/api/client";
import type { CreditApp, Job, LState, Pricing, PricingRule, Quote, RateCard, ScenarioKey, Wallet, WalletTx, overview } from "@live/lib/demo/logistics/engine";

export type { CreditApp, Job, LState, Pricing, PricingRule, Quote, RateCard, ScenarioKey, Wallet, WalletTx };
export { inr } from "@live/lib/demo/logistics/engine";
export type RestaurantWalletView = { wallet: Wallet & { credit_remaining: number }; tx: WalletTx[]; jobs: Job[]; credit_apps: CreditApp[] };
export type AdminState = LState & { overview: ReturnType<typeof overview> };
export type PublicTracking = { order_id: number; stage: Job["stage"]; history: { stage: Job["stage"]; at: string }[]; manual: boolean; quote_kind: "live" | "estimated"; delivery_charge: number; driver: { name: string; phone: string; vehicle: string; plate: string; eta_min: number; progress: number } | null };

export function logisticsError(e: unknown, fallback = "Something went wrong. Try again.") {
  if (axios.isAxiosError(e)) { const d = e.response?.data as { detail?: string } | undefined; return d?.detail ?? fallback; }
  return e instanceof Error ? e.message : fallback;
}

const L = "/api/logistics";
const A = "/api/admin/logistics";
export const logisticsApi = {
  quote: (body: { restaurant_id: number; distance_km: number; food_total: number }) => http.post<Quote>(`${L}/quote/`, body, { skipAuth: true }),
  publicTracking: (orderId: number) => http.get<PublicTracking | null>(`${L}/orders/${orderId}/public/`, { skipAuth: true }),
  wallet: () => http.get<RestaurantWalletView>(`${L}/wallet/`),
  recharge: (amount: number, idempotency_key: string) => http.post<RestaurantWalletView>(`${L}/wallet/recharge/`, { amount, idempotency_key }),
  applyCredit: (amount: number, reason: string) => http.post<CreditApp>(`${L}/wallet/credit-applications/`, { amount, reason }),
  orderAction: (orderId: number, action: "ready" | "advance" | "manual" | "cancel", body: Record<string, unknown> = {}) => http.post<Job>(`${L}/orders/${orderId}/${action}/`, body),
};
export const adminLogisticsApi = {
  state: () => http.get<AdminState>(`${A}/state/`),
  reset: () => http.post(`${A}/reset/`),
  scenarios: (s: Partial<Record<ScenarioKey, boolean>>) => http.patch(`${A}/scenarios/`, s),
  pricing: (p: Pricing) => http.patch(`${A}/pricing/`, p),
  rateCards: (rate_cards: RateCard[]) => http.put(`${A}/rate-cards/`, { rate_cards }),
  porter: (p: Partial<LState["porter"]>) => http.patch(`${A}/porter/`, p),
  rechargeCentral: (amount: number, reference: string) => http.post(`${A}/porter/recharge/`, { amount, reference }),
  adjust: (rid: number, amount: number, reason: string) => http.post(`${A}/wallets/${rid}/adjust/`, { amount, reason }),
  walletStatus: (rid: number, status: "active" | "suspended", reason: string) => http.post(`${A}/wallets/${rid}/status/`, { status, reason }),
  credit: (rid: number, limit: number, expiry: string | null, status: Wallet["credit_status"]) => http.post(`${A}/wallets/${rid}/credit/`, { limit, expiry, status }),
  decideCredit: (id: number, decision: "approved" | "rejected", body: { limit?: number; expiry?: string; note?: string }) => http.post(`${A}/credit-applications/${id}/decide/`, { decision, ...body }),
  orderAction: (orderId: number, action: "ready" | "advance" | "manual" | "cancel" | "transfer" | "settle" | "cod-settle", body: Record<string, unknown> = {}) => http.post<Job>(`${A}/orders/${orderId}/${action}/`, body),
};

export const STAGE_LABEL: Record<Job["stage"], string> = {
  quote_obtained: "Quote obtained", order_confirmed: "Order confirmed", preparing: "Preparing", ready: "Ready", booking_requested: "Booking requested",
  driver_assigned: "Driver assigned", picked_up: "Picked up", in_transit: "In transit", delivered: "Delivered", booking_failed: "Booking failed",
  funding_failed: "Funding check failed", payment_failed: "Payment failed", customer_cancelled: "Cancelled by customer", porter_cancelled: "Cancelled by Porter", manual_delivery: "Own rider delivery",
};
export const HAPPY_PATH: Job["stage"][] = ["quote_obtained", "order_confirmed", "preparing", "ready", "booking_requested", "driver_assigned", "picked_up", "in_transit", "delivered"];
export const FIN_LABEL: Record<string, string> = {
  payment_captured: "Payment captured", transfer_pending: "Transfer pending", transfer_created: "Transfer created", settlement_completed: "Settlement completed",
  reimbursement_pending: "Reimbursement pending", reconciled: "Reconciled", failed: "Failed", refunded: "Refunded", disputed: "Disputed", not_started: "—",
};
export const TX_LABEL: Record<WalletTx["type"], string> = {
  recharge: "Recharge", reservation: "Reservation", reservation_release: "Reservation release", porter_advance: "Porter advance", customer_reimbursement: "Customer reimbursement",
  credit_utilization: "Credit utilisation", credit_repayment: "Credit repayment", cancellation_charge: "Cancellation charge", refund_adjustment: "Refund adjustment", admin_adjustment: "Admin adjustment",
};
export const SCENARIOS: { key: ScenarioKey | "customer_cancel" | "porter_cancel" | "manual"; label: string; how: string }[] = [
  { key: "insufficient_balance", label: "Insufficient restaurant wallet balance", how: "Bookings and checkout quotes fail the funding check." },
  { key: "credit_exceeded", label: "Credit limit exceeded", how: "Shortfalls can't be covered by credit." },
  { key: "porter_unavailable", label: "Porter unavailable", how: "Checkout says delivery is unavailable; diners choose pickup." },
  { key: "quote_unavailable", label: "Live quote unavailable", how: "Checkout falls back to the rate-card estimate, labelled Estimated." },
  { key: "booking_rejected", label: "Booking rejected", how: "READY releases the reservation and offers your own rider." },
  { key: "booking_timeout", label: "Booking timed out", how: "Same as rejected, after Porter's timeout." },
  { key: "fare_differs", label: "Final fare differs from quote", how: "Final fare +18%; the customer still pays the approved amount." },
  { key: "customer_cancel", label: "Customer cancellation", how: "Use Cancel (customer) on a booking." },
  { key: "porter_cancel", label: "Porter cancellation", how: "Use Cancel (Porter) on a booking." },
  { key: "payment_failure", label: "Payment failure", how: "Online orders and wallet recharges fail." },
  { key: "settlement_failure", label: "Settlement failure", how: "Marking a transfer settled fails." },
  { key: "cod_partial", label: "COD partial collection", how: "Drivers collect only 80% of cash due." },
  { key: "manual", label: "Manual delivery fallback", how: "Use Own rider on a failed or unbooked delivery." },
];
