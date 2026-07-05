// ============================================================================
// ANALYTICS & REPORTS CONTRACTS
// ----------------------------------------------------------------------------
// Typed shapes for BI / analytics endpoints. Feature code imports strictly
// from here — no local duplication.
// ============================================================================
import type { CurrencyCode, ISODateString, OrderType, PaymentMethod } from "./apiContracts";

export type AnalyticsGranularity = "hour" | "day" | "week" | "month" | "year";

export interface AnalyticsRange {
  from?: ISODateString;
  to?: ISODateString;
  granularity?: AnalyticsGranularity;
  branch_id?: string | number;
  order_type?: OrderType;
}

export interface TrendPoint {
  label: string;         // formatted bucket label
  value: number;
  timestamp?: ISODateString;
}

export interface KPI {
  key: string;
  label: string;
  value: number;
  previous?: number;
  delta_percent?: number;
  format?: "currency" | "number" | "percent" | "duration_min";
  sparkline?: number[];
}

export interface ExecutiveSummary {
  currency: CurrencyCode;
  kpis: KPI[];
  generated_at: ISODateString;
}

export interface SalesSeries {
  granularity: AnalyticsGranularity;
  points: TrendPoint[];
  total: number;
  previous_total?: number;
  currency: CurrencyCode;
}

export interface HourlyHeatmapCell {
  weekday: number; // 0-6
  hour: number;    // 0-23
  value: number;
}

export interface RevenueBreakdown {
  by_order_type: { key: OrderType; amount: number; percent: number }[];
  by_payment_method: { key: PaymentMethod; amount: number; percent: number }[];
  gateway_split: { key: string; amount: number; percent: number }[];
  tax_collected: number;
  tips_collected: number;
  packing_charges: number;
  delivery_charges: number;
  discounts: number;
  gross_revenue: number;
  net_revenue: number;
  currency: CurrencyCode;
}

export interface RankedItem {
  id: string | number;
  name: string;
  quantity: number;
  revenue: number;
  share_percent: number;
}

export interface MenuAnalytics {
  top_categories: RankedItem[];
  top_items: RankedItem[];
  top_addons: RankedItem[];
  bottom_items: RankedItem[];
  currency: CurrencyCode;
}

export interface CustomerAnalytics {
  new_customers: number;
  returning_customers: number;
  repeat_purchase_percent: number;
  average_spend: number;
  lifetime_value?: number;
  top_customers: {
    id: string | number;
    name: string;
    orders: number;
    spend: number;
  }[];
  favorite_categories: RankedItem[];
  currency: CurrencyCode;
}

export interface DeliveryAnalytics {
  average_delivery_time_minutes: number;
  average_distance_km: number;
  success_rate_percent: number;
  late_delivery_percent: number;
  delivery_revenue: number;
  partner_performance: {
    id: string | number;
    name: string;
    deliveries: number;
    average_time_minutes: number;
    on_time_percent: number;
  }[];
}

export interface KitchenAnalytics {
  average_prep_time_minutes: number;
  queue_length: number;
  utilization_percent: number;
  slowest_orders: { order_id: string | number; minutes: number }[];
  fastest_orders: { order_id: string | number; minutes: number }[];
}

export interface RefundAnalytics {
  total_refunded: number;
  full_refunds: number;
  partial_refunds: number;
  failed_refunds: number;
  by_reason: { key: string; amount: number; count: number }[];
  by_gateway: { key: string; amount: number; count: number }[];
  by_time: TrendPoint[];
  currency: CurrencyCode;
}

export interface CouponAnalytics {
  total_redemptions: number;
  redemption_rate_percent: number;
  revenue_generated: number;
  discount_given: number;
  top_coupons: {
    code: string;
    redemptions: number;
    revenue: number;
    discount: number;
  }[];
  currency: CurrencyCode;
}

export interface StaffAnalytics {
  members: {
    id: string | number;
    name: string;
    role: string;
    orders_handled: number;
    kitchen_workload: number;
    delivery_workload: number;
    shift_utilization_percent: number;
    last_login?: ISODateString;
  }[];
}

// ---------- Reports ----------
export type ReportFormat = "csv" | "xlsx" | "pdf";
export type ReportType =
  | "payments" | "refunds" | "orders" | "sales" | "tax"
  | "customers" | "delivery" | "staff" | "coupons" | "menu";

export interface ReportFilters {
  from?: ISODateString;
  to?: ISODateString;
  restaurant_id?: string | number;
  branch_id?: string | number;
  order_type?: OrderType;
  payment_method?: PaymentMethod;
  customer_id?: string | number;
  delivery_partner_id?: string | number;
  staff_id?: string | number;
  coupon_code?: string;
  category_id?: string | number;
  menu_item_id?: string | number;
}

export interface ReportExportRequest extends ReportFilters {
  type: ReportType;
  format: ReportFormat;
}

export type ScheduleFrequency = "daily" | "weekly" | "monthly";
export type ScheduleDestination = "email" | "download";

export interface ScheduledReport {
  id: string | number;
  type: ReportType;
  format: ReportFormat;
  frequency: ScheduleFrequency;
  destination: ScheduleDestination;
  email?: string;
  enabled: boolean;
  created_at: ISODateString;
  next_run_at?: ISODateString;
}

export interface ScheduledReportPayload {
  type: ReportType;
  format: ReportFormat;
  frequency: ScheduleFrequency;
  destination: ScheduleDestination;
  email?: string;
  enabled?: boolean;
}
