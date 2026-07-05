import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  summary:      "/menu/api/analytics/summary/",
  dailySales:   "/menu/api/analytics/daily-sales/",
  monthlySales: "/menu/api/analytics/monthly-sales/",
  paymentMethods: "/menu/api/analytics/payment-methods/",
  refundSummary: "/menu/api/analytics/refunds/",
  topCustomers: "/menu/api/analytics/top-customers/",
  topItems:     "/menu/api/analytics/top-items/",
  delivery:     "/menu/api/analytics/delivery/",
};

export const analyticsApi = {
  summary: (params?: Record<string, unknown>) => apiClient.get(P.summary, { query: params }),
  dailySales: (params?: Record<string, unknown>) => apiClient.get(P.dailySales, { query: params }),
  monthlySales: (params?: Record<string, unknown>) => apiClient.get(P.monthlySales, { query: params }),
  paymentMethods: (params?: Record<string, unknown>) => apiClient.get(P.paymentMethods, { query: params }),
  refundSummary: (params?: Record<string, unknown>) => apiClient.get(P.refundSummary, { query: params }),
  topCustomers: (params?: Record<string, unknown>) => apiClient.get(P.topCustomers, { query: params }),
  topItems: (params?: Record<string, unknown>) => apiClient.get(P.topItems, { query: params }),
  delivery: (params?: Record<string, unknown>) => apiClient.get(P.delivery, { query: params }),
};
