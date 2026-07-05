// ------------------------------------------------------------------
// EMPTY SERVICE STUBS
// ------------------------------------------------------------------
// Each service file below owns its endpoint list. Real payloads land in
// Phase 4 / 5 / 6. Kept as thin objects so importers can already reference
// stable names (`paymentsApi`, `receiptsApi`, ...) and only path strings
// need updating once the Django team publishes the contract.
import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract) — placeholder paths, safe to swap in one place.
const P = {
  createOrder:  "/menu/api/payments/create-order/",
  verify:       "/menu/api/payments/verify/",
  history:      "/menu/api/payments/",
  detail:       (id: string | number) => `/menu/api/payments/${id}/`,
};

export const paymentsApi = {
  createRazorpayOrder: (payload: { order_id: number | string; amount: number; currency?: string }) =>
    apiClient.post(P.createOrder, payload),
  verify: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    order_id: number | string;
  }) => apiClient.post(P.verify, payload),
  list: (params?: Record<string, unknown>) => apiClient.get(P.history, { query: params }),
  get: (id: string | number) => apiClient.get(P.detail(id)),
};
