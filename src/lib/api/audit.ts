import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  payment: (id: string | number) => `/menu/api/payments/${id}/audit/`,
  order:   (id: string | number) => `/menu/api/orders/${id}/audit/`,
};

export interface AuditEvent {
  id: string | number;
  timestamp: string;
  action: string;
  description?: string;
  user?: string | null;
  metadata?: Record<string, unknown>;
}

export const auditApi = {
  paymentTimeline: (paymentId: string | number) =>
    apiClient.get<AuditEvent[]>(P.payment(paymentId)),
  orderTimeline: (orderId: string | number) =>
    apiClient.get<AuditEvent[]>(P.order(orderId)),
};
