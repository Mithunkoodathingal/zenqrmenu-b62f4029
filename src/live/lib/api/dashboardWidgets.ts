import { apiClient } from "@live/lib/apiClient";

// TODO(backend-contract)
const P = { widgets: "/menu/api/dashboard/widgets/" };

export interface DashboardWidgets {
  todays_orders: number;
  live_orders: number;
  kitchen_load: number;
  delivery_load: number;
  pending_payments: number;
  todays_revenue: number;
  avg_prep_minutes?: number;
  avg_delivery_minutes?: number;
  customer_satisfaction?: number;
}

export const dashboardWidgetsApi = {
  get: () => apiClient.get<DashboardWidgets>(P.widgets),
};
