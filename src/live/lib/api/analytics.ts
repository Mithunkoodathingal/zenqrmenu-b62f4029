import { apiClient } from "@live/lib/apiClient";
import type {
  AnalyticsRange, ExecutiveSummary, SalesSeries, HourlyHeatmapCell,
  RevenueBreakdown, MenuAnalytics, CustomerAnalytics, DeliveryAnalytics,
  KitchenAnalytics, RefundAnalytics, CouponAnalytics, StaffAnalytics,
} from "@live/lib/contracts/analyticsContracts";

// TODO(backend-contract): finalize endpoint paths with the Django backend.
const P = {
  executive:     "/menu/api/analytics/executive/",
  summary:       "/menu/api/analytics/summary/",
  sales:         "/menu/api/analytics/sales/",
  dailySales:    "/menu/api/analytics/daily-sales/",
  monthlySales:  "/menu/api/analytics/monthly-sales/",
  hourlyHeatmap: "/menu/api/analytics/heatmap/",
  revenue:       "/menu/api/analytics/revenue/",
  paymentMethods:"/menu/api/analytics/payment-methods/",
  refundSummary: "/menu/api/analytics/refunds/",
  menu:          "/menu/api/analytics/menu/",
  topCustomers:  "/menu/api/analytics/top-customers/",
  topItems:      "/menu/api/analytics/top-items/",
  customers:     "/menu/api/analytics/customers/",
  delivery:      "/menu/api/analytics/delivery/",
  kitchen:       "/menu/api/analytics/kitchen/",
  coupons:       "/menu/api/analytics/coupons/",
  staff:         "/menu/api/analytics/staff/",
};

const q = (r?: AnalyticsRange) => (r ? (r as unknown as Record<string, unknown>) : undefined);

export const analyticsApi = {
  executive:      (r?: AnalyticsRange) => apiClient.get<ExecutiveSummary>(P.executive, { query: q(r) }),
  summary:        (r?: AnalyticsRange) => apiClient.get(P.summary, { query: q(r) }),
  sales:          (r?: AnalyticsRange) => apiClient.get<SalesSeries>(P.sales, { query: q(r) }),
  dailySales:     (r?: AnalyticsRange) => apiClient.get<SalesSeries>(P.dailySales, { query: q(r) }),
  monthlySales:   (r?: AnalyticsRange) => apiClient.get<SalesSeries>(P.monthlySales, { query: q(r) }),
  hourlyHeatmap:  (r?: AnalyticsRange) => apiClient.get<HourlyHeatmapCell[]>(P.hourlyHeatmap, { query: q(r) }),
  revenue:        (r?: AnalyticsRange) => apiClient.get<RevenueBreakdown>(P.revenue, { query: q(r) }),
  paymentMethods: (r?: AnalyticsRange) => apiClient.get(P.paymentMethods, { query: q(r) }),
  refundSummary:  (r?: AnalyticsRange) => apiClient.get<RefundAnalytics>(P.refundSummary, { query: q(r) }),
  menu:           (r?: AnalyticsRange) => apiClient.get<MenuAnalytics>(P.menu, { query: q(r) }),
  topCustomers:   (r?: AnalyticsRange) => apiClient.get(P.topCustomers, { query: q(r) }),
  topItems:       (r?: AnalyticsRange) => apiClient.get(P.topItems, { query: q(r) }),
  customers:      (r?: AnalyticsRange) => apiClient.get<CustomerAnalytics>(P.customers, { query: q(r) }),
  delivery:       (r?: AnalyticsRange) => apiClient.get<DeliveryAnalytics>(P.delivery, { query: q(r) }),
  kitchen:        (r?: AnalyticsRange) => apiClient.get<KitchenAnalytics>(P.kitchen, { query: q(r) }),
  coupons:        (r?: AnalyticsRange) => apiClient.get<CouponAnalytics>(P.coupons, { query: q(r) }),
  staff:          (r?: AnalyticsRange) => apiClient.get<StaffAnalytics>(P.staff, { query: q(r) }),
};
