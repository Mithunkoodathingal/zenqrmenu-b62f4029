import { customerSession } from "./planned";
import { canUseCustomerBenefits } from "@/lib/customerRules";
import { apiClient, ApiError } from "@/lib/apiClient";

// Django: restaurant/views/lovable_features.py (Coupon*APIView)
const P = {
  list: "/api/coupons/",
  detail: (id: string | number) => `/api/coupons/${id}/`,
  validate: (restaurantId: string | number) => `/api/restaurants/${restaurantId}/coupons/validate/`,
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
  /** Listed on the public menu (otherwise a "secret" code diners must know). */
  show_on_menu?: boolean;
  /** everyone · signed-in diners only · specific customers. Redeeming always needs sign-in. */
  audience?: CouponAudience;
  customer_emails?: string[];
}

export type CouponAudience = "everyone" | "signed_in" | "selected";

export interface CouponValidation {
  valid: boolean;
  reason?: string;
  discount?: number;
  coupon?: Coupon;
}

interface BackendCoupon {
  id: number;
  code: string;
  discount_type: "percent" | "fixed" | "bogo";
  value: string | number;
  minimum_order_amount?: string | number | null;
  maximum_discount?: string | number | null;
  usage_limit?: number | null;
  used_count?: number;
  valid_from?: string | null;
  valid_until?: string | null;
  is_active: boolean;
  description?: string;
  per_user_limit?: number | null;
  applicable_days?: number[];
  show_on_menu?: boolean;
  audience?: CouponAudience;
  customer_emails?: string[];
}

const TYPE_TO_BACKEND = { percentage: "percent", flat: "fixed", bogo: "bogo" } as const;
const TYPE_FROM_BACKEND = { percent: "percentage", fixed: "flat", bogo: "bogo" } as const;
const num = (v: unknown) => (v === null || v === undefined || v === "" ? undefined : Number(v));

function fromBackend(c: BackendCoupon): Coupon {
  return {
    id: c.id,
    code: c.code,
    description: c.description ?? "",
    type: TYPE_FROM_BACKEND[c.discount_type] ?? "percentage",
    value: Number(c.value ?? 0),
    min_order_amount: num(c.minimum_order_amount) || undefined,
    max_discount_amount: num(c.maximum_discount),
    usage_limit: c.usage_limit ?? undefined,
    used_count: c.used_count ?? 0,
    per_user_limit: c.per_user_limit ?? undefined,
    starts_at: c.valid_from ?? null,
    expires_at: c.valid_until ?? null,
    applicable_days: c.applicable_days?.length ? c.applicable_days : [0, 1, 2, 3, 4, 5, 6],
    is_active: c.is_active,
    show_on_menu: c.show_on_menu ?? true,
    audience: c.audience ?? "everyone",
    customer_emails: c.customer_emails ?? [],
  };
}

const toIso = (v?: string | null) => (v ? new Date(v).toISOString() : null);

function toBackend(c: Partial<Coupon>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (c.code !== undefined) out.code = c.code;
  if (c.description !== undefined) out.description = c.description;
  if (c.type !== undefined) out.discount_type = TYPE_TO_BACKEND[c.type];
  if (c.value !== undefined) out.value = c.type === "bogo" ? 0 : c.value;
  if ("min_order_amount" in c) out.minimum_order_amount = c.min_order_amount ?? 0;
  if ("max_discount_amount" in c) out.maximum_discount = c.max_discount_amount ?? null;
  if ("usage_limit" in c) out.usage_limit = c.usage_limit ?? null;
  if ("per_user_limit" in c) out.per_user_limit = c.per_user_limit ?? null;
  if ("starts_at" in c) out.valid_from = toIso(c.starts_at);
  if ("expires_at" in c) out.valid_until = toIso(c.expires_at);
  if (c.applicable_days !== undefined) out.applicable_days = c.applicable_days;
  if (c.is_active !== undefined) out.is_active = c.is_active;
  if (c.show_on_menu !== undefined) out.show_on_menu = c.show_on_menu;
  if (c.audience !== undefined) out.audience = c.audience;
  if (c.customer_emails !== undefined) out.customer_emails = c.audience === "selected" ? c.customer_emails : [];
  return out;
}

export const couponsApi = {
  list: async () => {
    const res = await apiClient.get<{ coupons: BackendCoupon[] }>(P.list);
    return (res?.coupons ?? []).map(fromBackend);
  },
  create: async (payload: Partial<Coupon>) => {
    const res = await apiClient.post<{ coupon: BackendCoupon }>(P.list, toBackend(payload));
    return fromBackend(res.coupon);
  },
  update: async (id: string | number, payload: Partial<Coupon>) => {
    const res = await apiClient.patch<{ coupon: BackendCoupon }>(P.detail(id), toBackend(payload));
    return fromBackend(res.coupon);
  },
  /** Backend soft-deletes: the coupon is deactivated, not removed. */
  remove: (id: string | number) => apiClient.delete<void>(P.detail(id)),
  validate: async (
    code: string,
    order_amount: number,
    restaurant_id?: string | number,
    extra?: {
      order_type?: "dinein" | "pickup" | "delivery";
      customer_phone?: string;
      customer_email?: string;
      items?: { price: number; quantity: number }[];
    },
  ): Promise<CouponValidation> => {
    const session = customerSession.get();
    if (!canUseCustomerBenefits(session)) throw new Error("Sign in with a verified customer account to use coupons.");
    if (restaurant_id === undefined || restaurant_id === null || restaurant_id === "") {
      return { valid: false, reason: "Restaurant is required to check a coupon." };
    }
    try {
      const res = await apiClient.post<{ discount_amount: string | number }>(
        P.validate(restaurant_id),
        { code, order_amount, ...extra },
        { auth: false, headers: { Authorization: `Bearer ${session?.access}` } },
      );
      return { valid: true, discount: Number(res.discount_amount ?? 0) };
    } catch (e) {
      if (e instanceof ApiError && e.status === 400) return { valid: false, reason: e.message };
      throw e;
    }
  },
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
