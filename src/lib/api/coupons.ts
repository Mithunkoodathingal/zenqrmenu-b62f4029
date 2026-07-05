import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  list: "/menu/api/coupons/",
  detail: (id: string | number) => `/menu/api/coupons/${id}/`,
  validate: "/menu/api/coupons/validate/",
};

export type CouponType = "percentage" | "flat" | "bogo";

export interface Coupon {
  id: number | string;
  code: string;
  description?: string;
  type: CouponType;
  value: number;
  min_order_amount?: number;
  max_discount_amount?: number;
  usage_limit?: number;
  used_count?: number;
  per_user_limit?: number;
  starts_at?: string | null;
  expires_at?: string | null;
  applicable_days?: number[]; // 0=Sun..6=Sat
  is_active: boolean;
}

export interface CouponValidation {
  valid: boolean;
  reason?: string;
  discount?: number;
  coupon?: Coupon;
}

export const couponsApi = {
  list: () => apiClient.get<Coupon[]>(P.list),
  create: (payload: Partial<Coupon>) => apiClient.post<Coupon>(P.list, payload),
  update: (id: string | number, payload: Partial<Coupon>) =>
    apiClient.patch<Coupon>(P.detail(id), payload),
  remove: (id: string | number) => apiClient.delete<void>(P.detail(id)),
  validate: (code: string, order_amount: number, restaurant_id?: string | number) =>
    apiClient.post<CouponValidation>(P.validate, { code, order_amount, restaurant_id }, { auth: false }),
};

export function couponScheduleLabel(c: Coupon): string {
  const now = Date.now();
  const start = c.starts_at ? new Date(c.starts_at).getTime() : 0;
  const end = c.expires_at ? new Date(c.expires_at).getTime() : Infinity;
  if (!c.is_active) return "Disabled";
  if (now < start) return `Scheduled · starts ${new Date(start).toLocaleDateString()}`;
  if (now > end) return "Expired";
  return "Active";
}
