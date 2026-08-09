// Types mirroring the Django REST Framework serializers of the ZenQRMenu backend.
// Only fields the backend actually returns are declared here.

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Restaurant {
  id: number;
  name: string;
  about?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  cuisine_type?: string;
  logo?: string | null;
  logo_url?: string | null;
  cover_image?: string | null;
  cover_image_url?: string | null;
  phone_country_code?: string;
  phone?: string;
  alternate_phone?: string;
  email?: string;
  website?: string;
  tax_enabled?: boolean;
  tax_name?: string;
  tax_percentage?: number | string;
  prices_include_tax?: boolean;
  tax_registration_number?: string;
  fssai_number?: string;
  cgst_percentage?: number | string;
  sgst_percentage?: number | string;
  igst_percentage?: number | string;
  invoice_prefix?: string;
  currency_code?: string;
  currency_symbol?: string;
  currency_decimal_places?: number;
  footer_message?: string;
  timezone?: string;
  default_payment_gateway?: string;
  delivery_enabled?: boolean;
  pickup_enabled?: boolean;
  cash_on_delivery?: boolean;
  cash_on_pickup?: boolean;
  delivery_latitude?: number | string | null;
  delivery_longitude?: number | string | null;
  free_delivery_radius_km?: number | string | null;
  maximum_delivery_radius_km?: number | string | null;
  delivery_charge_per_km?: number | string | null;
  minimum_delivery_order?: number | string | null;
  average_preparation_time?: number | null;
  slug?: string;
}

export interface NearbyRestaurant {
  id: number;
  name: string;
  city: string;
  distance_km: number;
  delivery_enabled: boolean;
  pickup_enabled: boolean;
}

export interface Category {
  id: number;
  name: string;
}

export interface FoodItem {
  id: number;
  name: string;
  description?: string;
  price: number | string;
  category: number;
  is_available: boolean;
  image?: string | null;
}

export interface RestaurantTable {
  id: number;
  table_number: number | string;
  qr_code?: string | null;
}

export interface OrderItem {
  id: number;
  food_item?: number;
  food_item_name?: string;
  name?: string;
  quantity: number;
  price?: number | string;
  total_price?: number | string;
  selected_addons?: unknown[];
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

export interface Order {
  id: number;
  order_number: string;
  restaurant: number;
  table?: number | null;
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  customer_note?: string;
  customer_country?: string;
  customer_country_code?: string;
  order_type?: string;
  customer_address?: string;
  customer_city?: string;
  customer_state?: string;
  customer_pincode?: string;
  delivery_latitude?: number | string | null;
  delivery_longitude?: number | string | null;
  delivery_distance_km?: number | string | null;
  delivery_charge?: number | string;
  delivery_status?: string;
  scheduled_time?: string | null;
  pickup_verified?: boolean;
  delivery_verified?: boolean;
  delivery_person_name?: string | null;
  delivery_person_phone?: string | null;
  assigned_at?: string | null;
  picked_at?: string | null;
  delivered_at?: string | null;
  status: OrderStatus | string;
  payment_status?: string;
  is_completed?: boolean;
  created_at: string;
  completed_at?: string | null;
  subtotal?: number | string;
  discount_amount?: number | string;
  tax_amount?: number | string;
  packing_charge?: number | string;
  tip_amount?: number | string;
  round_off?: number | string;
  grand_total?: number | string;
  cgst?: number | string;
  sgst?: number | string;
  igst?: number | string;
  total_price_cached?: number | string;
  kitchen_printed?: boolean;
  receipt_printed?: boolean;
  is_deleted?: boolean;
  order_items?: OrderItem[];
}

export interface Staff {
  id: number;
  name?: string;
  full_name?: string;
  email?: string;
  phone?: string;
  role?: string;
  is_active?: boolean;
  shift_status?: string;
  created_at?: string;
}

export interface Attendance {
  id: number;
  staff: number;
  staff_name?: string;
  attendance_date: string;
  clock_in?: string | null;
  clock_out?: string | null;
  total_hours?: number | string | null;
  status?: string;
}

export interface StaffBreak {
  id: number;
  staff: number;
  staff_name?: string;
  break_start?: string | null;
  break_end?: string | null;
  duration_minutes?: number | null;
}

export interface KitchenNote {
  id: number;
  order?: number | null;
  note: string;
  note_type?: string;
  is_internal?: boolean;
  is_pinned?: boolean;
  created_at?: string;
  created_by?: string | null;
}

export interface KDSOrder extends Order {
  kitchen_status?: string;
  kitchen_priority?: string;
  kitchen_notes?: KitchenNote[];
  table_number?: string | number | null;
}

export interface KDSStatistics {
  [key: string]: unknown;
}

export interface Payment {
  id: number;
  order?: number;
  transaction_id?: string;
  amount?: number | string;
  currency?: string;
  status?: string;
  gateway?: string;
  method?: string;
  customer_name?: string;
  created_at?: string;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
}

export interface PaymentRefund {
  id: number;
  payment?: number;
  amount?: number | string;
  reason?: string;
  status?: string;
  created_at?: string;
}

export interface Receipt {
  id?: number;
  order?: number;
  receipt_number?: string;
  created_at?: string;
  [key: string]: unknown;
}

export interface SubscriptionPlan {
  id: number;
  name: string;
  price: number;
  duration_days: number;
  table_limit: number;
}

export interface Subscription {
  has_subscription: boolean;
  is_active?: boolean;
  plan?: string;
  plan_id?: number;
  price?: string;
  table_limit?: number;
}

export interface AuditLogEntry {
  id: number;
  action?: string;
  description?: string;
  user?: string | null;
  created_at?: string;
  [key: string]: unknown;
}
