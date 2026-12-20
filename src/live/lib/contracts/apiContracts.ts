// ============================================================================
// API CONTRACTS — SINGLE SOURCE OF TRUTH
// ----------------------------------------------------------------------------
// Every request / response shape used by the frontend against the Django
// backend MUST be declared here. Feature code imports strictly from
// `@/lib/contracts/apiContracts` and never redeclares a shape locally.
//
// Naming: `X` = entity, `XCreatePayload` = write body, `XResponse` = server
// return, `XListParams` = query params. Optional fields represent "the backend
// MAY omit this" — never "we haven't decided yet".
// ============================================================================

// ---------- Shared primitives ----------
export type ID = string | number;
export type ISODateString = string;
export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "AED";

export type OrderType = "dinein" | "pickup" | "delivery";
export type OrderStatus =
  | "pending" | "confirmed" | "preparing" | "ready"
  | "out_for_delivery" | "completed" | "cancelled";
export type PaymentStatus =
  | "created" | "pending" | "authorized" | "paid" | "failed"
  | "cancelled" | "refunded" | "partially_refunded";
export type PaymentMethod = "razorpay" | "cash" | "cod" | "upi" | "wallet";
export type RefundStatus =
  | "pending" | "processing" | "processed" | "failed" | "cancelled";
export type OtpChannel = "sms" | "email" | "whatsapp";

export interface Money {
  amount: number;      // major units (e.g. 199.50)
  currency: CurrencyCode;
}

export interface PaginatedResponse<T> {
  count: number;
  next?: string | null;
  previous?: string | null;
  results: T[];
}

export interface ApiErrorShape {
  code: string;
  message: string;
  status: number;
  details?: Record<string, unknown>;
}

// ---------- Restaurant settings ----------
export interface WorkingHoursDay {
  open: boolean;
  opens_at?: string;   // "09:00"
  closes_at?: string;  // "22:00"
}
export type WeekDay = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type WorkingHours = Record<WeekDay, WorkingHoursDay>;

export interface RestaurantSettings {
  id: ID;
  name: string;
  currency: CurrencyCode;
  tax_percent: number;
  packing_charge: number;
  latitude?: number;
  longitude?: number;
  address?: string;
  working_hours?: WorkingHours;
  holidays?: ISODateString[];
  delivery_enabled: boolean;
  pickup_enabled: boolean;
  dinein_enabled: boolean;
  free_delivery_radius_km: number;
  max_delivery_radius_km: number;
  charge_per_extra_km: number;
  minimum_order_amount?: number;
}

// ---------- Orders ----------
export interface OrderItem {
  id?: ID;
  menu_item_id: ID;
  name: string;
  quantity: number;
  unit_price: number;
  variant_id?: string;
  variant_label?: string;
  addons?: { id: string; name: string; price: number }[];
  notes?: string;
}

export interface OrderTotals {
  subtotal: number;
  discount: number;
  tax: number;
  packing: number;
  delivery: number;
  tip: number;
  grand_total: number;
}

export interface Order {
  id: ID;
  restaurant_id: ID;
  order_type: OrderType;
  status: OrderStatus;
  table_id?: ID | null;
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  items: OrderItem[];
  totals: OrderTotals;
  currency: CurrencyCode;
  payment_status: PaymentStatus;
  payment_method?: PaymentMethod;
  scheduled_for?: ISODateString | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface OrderCreatePayload {
  restaurant_id: ID;
  order_type: OrderType;
  table_id?: ID | null;
  items: Omit<OrderItem, "id">[];
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  scheduled_for?: ISODateString | null;
  coupon_code?: string;
  delivery_address?: DeliveryAddress;
  tip?: number;
}

export interface OrderStatusUpdatePayload {
  status: OrderStatus;
  note?: string;
}

// ---------- Payments ----------
export interface CreatePaymentPayload {
  order_id: ID;
  amount: number;         // major units; server MUST recompute authoritative amount
  currency?: CurrencyCode;
}

export interface CreatePaymentResponse {
  razorpay_key: string;   // publishable key returned by backend — never bundled client-side
  razorpay_order_id: string;
  amount: number;         // minor units (paise)
  currency: CurrencyCode;
  order_id: ID;
}

export interface VerifyPaymentPayload {
  order_id: ID;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifyPaymentResponse {
  verified: boolean;
  order_id: ID;
  payment_id: ID;
  status: PaymentStatus;
}

export interface Payment {
  id: ID;
  order_id: ID;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  currency: CurrencyCode;
  razorpay_payment_id?: string;
  razorpay_order_id?: string;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// ---------- Refunds ----------
export interface RefundCreatePayload {
  payment_id: ID;
  amount: number;         // major units; partial refunds allowed
  reason: string;
  notify_customer?: boolean;
}

export interface Refund {
  id: ID;
  payment_id: ID;
  order_id: ID;
  amount: number;
  currency: CurrencyCode;
  status: RefundStatus;
  reason: string;
  gateway_refund_id?: string;
  created_at: ISODateString;
  processed_at?: ISODateString;
}

// ---------- Receipts ----------
export interface Receipt {
  id: ID;
  order_id: ID;
  number: string;
  pdf_url?: string;
  html?: string;
  issued_at: ISODateString;
}

export interface ReceiptSendPayload {
  channel: "email" | "whatsapp" | "sms";
  destination: string;
}

// ---------- Reconciliation ----------
export interface ReconciliationEntry {
  order_id: ID;
  payment_id?: ID;
  local_status: PaymentStatus;
  gateway_status?: PaymentStatus;
  amount_local: number;
  amount_gateway?: number;
  mismatch: boolean;
  mismatch_reason?: string;
  last_checked_at: ISODateString;
}

export interface ReconcileActionPayload {
  order_id: ID;
  action: "sync_from_gateway" | "mark_failed" | "mark_paid";
  note?: string;
}

// ---------- OTP ----------
export interface OtpSendPayload {
  order_id: ID;
  channel: OtpChannel;
  destination: string;
  purpose: "pickup" | "delivery" | "payment";
}

export interface OtpVerifyPayload {
  order_id: ID;
  otp: string;
  purpose: "pickup" | "delivery" | "payment";
}

export interface OtpResponse {
  sent: boolean;
  expires_at: ISODateString;
  channel: OtpChannel;
  resend_available_in_seconds: number;
}

// ---------- Delivery ----------
export interface DeliveryAddress {
  line1: string;
  line2?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  latitude: number;
  longitude: number;
  landmark?: string;
}

export interface DeliveryQuote {
  distance_km: number;
  inside_area: boolean;
  delivery_charge: number;
  eta_minutes: number;
  minimum_order_met: boolean;
  minimum_shortfall: number;
  currency: CurrencyCode;
}

export interface DeliveryQuoteRequest {
  restaurant_id: ID;
  address: DeliveryAddress;
  subtotal?: number;
}

export interface DeliveryTracking {
  order_id: ID;
  status: OrderStatus;
  partner?: { id: ID; name: string; phone?: string; vehicle?: string };
  partner_location?: { latitude: number; longitude: number; updated_at: ISODateString };
  eta_minutes?: number;
  route?: Array<{ latitude: number; longitude: number }>;
}
