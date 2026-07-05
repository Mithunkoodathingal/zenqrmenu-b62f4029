import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  create: "/menu/api/refunds/",
  list:   "/menu/api/refunds/",
  detail: (id: string | number) => `/menu/api/refunds/${id}/`,
  cancel: (id: string | number) => `/menu/api/refunds/${id}/cancel/`,
};

export const refundsApi = {
  create: (payload: { payment_id: string | number; amount: number; reason: string }) =>
    apiClient.post(P.create, payload),
  list: (params?: Record<string, unknown>) => apiClient.get(P.list, { query: params }),
  get: (id: string | number) => apiClient.get(P.detail(id)),
  cancel: (id: string | number) => apiClient.post(P.cancel(id)),
};
