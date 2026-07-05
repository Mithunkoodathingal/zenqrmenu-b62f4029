import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  reconcile: (paymentId: string | number) => `/menu/api/payments/${paymentId}/reconcile/`,
};

export const reconciliationApi = {
  reconcile: (paymentId: string | number) =>
    apiClient.post<{
      gateway_status: string;
      local_status: string;
      differences: Record<string, unknown>;
      payment_fixes: string[];
      order_fixes: string[];
    }>(P.reconcile(paymentId)),
};
