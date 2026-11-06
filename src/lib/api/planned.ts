/**
 * Planned endpoints (Phase D backend). The frontend calls these real URLs;
 * until the server ships them they return 404/405/501 and screens show an
 * honest "not available yet on the server" state. No mock data, ever.
 */
import axios from "axios";
import { http } from "@/api/client";
import type { NearbyRestaurant } from "@/lib/api/delivery";
import { DEMO_ENABLED, DEMO_CUSTOMER_EMAIL, DEMO_OTP, DEMO_TOKEN, demoNearby, demoStore, isDemoToken } from "@/lib/demo/demoData";

export class NotAvailableYet extends Error {
  constructor(public endpoint: string) {
    super("This feature isn't available on the server yet.");
    this.name = "NotAvailableYet";
  }
}

export function isNotAvailable(e: unknown): e is NotAvailableYet {
  return e instanceof NotAvailableYet;
}

async function planned<T>(endpoint: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (axios.isAxiosError(e) && [404, 405, 501].includes(e.response?.status ?? 0)) {
      throw new NotAvailableYet(endpoint);
    }
    throw e;
  }
}

// ─── Types (planned contract) ───────────────────────────────────────────────
export interface CustomerMe { id: number; name: string; email: string; phone?: string; email_verified: boolean; marketing_opt_in?: boolean }
export interface CustomerAddress {
  id: number; label: string; recipient_name: string; phone: string; house: string; street?: string; area?: string;
  city: string; state?: string; postal_code?: string; latitude?: number | string | null; longitude?: number | string | null;
  is_default: boolean; full_address?: string;
}
export interface CustomerOrderSummary {
  id: number; order_number?: string; restaurant_name: string; order_type: string;
  status: string; total_price: number | string; created_at: string; can_review: boolean; reviewed: boolean;
}
export interface ReviewEligibility { eligible: boolean; reason?: string; existing_review_id?: number | null; editable_until?: string | null }
export interface BranchRow { id: number; name: string; city?: string; address?: string; is_active: boolean; is_main?: boolean }
export interface BranchItemOverride { food_item: number; branch: number; is_available?: boolean | null; price?: number | null }
export interface RecipeLine { id?: number; inventory_item: number; inventory_item_name?: string; quantity: number; unit: string }
export interface Recipe { id: number; food_item: number; food_item_name: string; lines: RecipeLine[]; version: number }
export interface DeliveryAssignmentRow {
  id: number; order_id: number; order_number?: string; customer_name?: string; customer_phone?: string;
  address?: string; status: "assigned" | "started" | "delivered" | "cancelled"; total_price?: number | string;
}
export interface StaffMe { id: number; name: string; role: string; restaurant_id: number; branch_id?: number | null }
export interface PaymentIncentive { enabled: boolean; type: "percent" | "fixed"; value: number; max_discount?: number | null; min_order?: number | null; order_types: string[] }

const CUST = "/api/customers";
/** Customer endpoints use the customer's own token, never the owner's. */
const co = () => {
  const t = customerSession.get()?.access;
  return { skipAuth: true, headers: t ? { Authorization: `Bearer ${t}` } : {} };
};

const realApi = {
  publicRestaurant: (id: number) => planned("/api/public/restaurants/{id}/", () => http.get<NearbyRestaurant>(`/api/public/restaurants/${id}/`, { skipAuth: true })),
  // Customer auth (email OTP — approved decision)
  requestEmailOtp: (email: string) =>
    planned(`${CUST}/auth/email/request-otp/`, () => http.post<{ detail: string }>(`${CUST}/auth/email/request-otp/`, { email }, { skipAuth: true })),
  verifyEmailOtp: (email: string, code: string, name?: string) =>
    planned(`${CUST}/auth/email/verify-otp/`, () =>
      http.post<{ access: string; refresh: string; customer: CustomerMe }>(`${CUST}/auth/email/verify-otp/`, { email, code, name }, { skipAuth: true })),
  me: () => planned(`${CUST}/me/`, () => http.get<CustomerMe>(`${CUST}/me/`, co())),
  updateMe: (p: Partial<CustomerMe>) => planned(`${CUST}/me/`, () => http.patch<CustomerMe>(`${CUST}/me/`, p, co())),
  myOrders: () => planned(`${CUST}/me/orders/`, () => http.get<CustomerOrderSummary[]>(`${CUST}/me/orders/`, co())),
  myOrder: (id: number) => planned(`${CUST}/me/orders/{id}/`, () => http.get<CustomerOrderSummary & { items: { name: string; quantity: number; price: number }[] }>(`${CUST}/me/orders/${id}/`, co())),
  // Saved delivery addresses (signed-in customer only)
  addresses: () => planned(`${CUST}/me/addresses/`, () => http.get<CustomerAddress[]>(`${CUST}/me/addresses/`, co())),
  createAddress: (a: Partial<CustomerAddress>) => planned(`${CUST}/me/addresses/`, () => http.post<CustomerAddress>(`${CUST}/me/addresses/`, a, co())),
  updateAddress: (id: number, a: Partial<CustomerAddress>) => planned(`${CUST}/me/addresses/{id}/`, () => http.patch<CustomerAddress>(`${CUST}/me/addresses/${id}/`, a, co())),
  deleteAddress: (id: number) => planned(`${CUST}/me/addresses/{id}/`, () => http.delete(`${CUST}/me/addresses/${id}/`, co())),
  setDefaultAddress: (id: number) => planned(`${CUST}/me/addresses/{id}/set-default/`, () => http.post<CustomerAddress>(`${CUST}/me/addresses/${id}/set-default/`, {}, co())),
  reviewEligibility: (orderId: number) =>
    planned(`${CUST}/me/orders/{id}/review-eligibility/`, () => http.get<ReviewEligibility>(`${CUST}/me/orders/${orderId}/review-eligibility/`, co())),
  submitVerifiedReview: (orderId: number, body: { rating: number; comment: string }) =>
    planned(`${CUST}/me/orders/{id}/review/`, () => http.post(`${CUST}/me/orders/${orderId}/review/`, body, co())),

  // Branches (shared menu + per-branch overrides — approved decision)
  branches: () => planned("/api/branches/", () => http.get<BranchRow[]>("/api/branches/")),
  createBranch: (b: Partial<BranchRow>) => planned("/api/branches/", () => http.post<BranchRow>("/api/branches/", b)),
  updateBranch: (id: number, b: Partial<BranchRow>) => planned("/api/branches/{id}/", () => http.patch<BranchRow>(`/api/branches/${id}/`, b)),
  branchOverrides: (branchId: number) =>
    planned("/api/branches/{id}/menu-overrides/", () => http.get<BranchItemOverride[]>(`/api/branches/${branchId}/menu-overrides/`)),

  // Recipes (stock reserved on confirm, deducted on complete, released on cancel)
  recipes: () => planned("/api/recipes/", () => http.get<Recipe[]>("/api/recipes/")),
  saveRecipe: (foodItemId: number, lines: RecipeLine[]) =>
    planned("/api/recipes/", () => http.put<Recipe>(`/api/recipes/${foodItemId}/`, { lines })),

  // Delivery staff + live tracking
  myDeliveries: () => planned("/api/delivery/my-assignments/", () => http.get<DeliveryAssignmentRow[]>("/api/delivery/my-assignments/")),
  setDeliveryState: (id: number, action: "start" | "delivered") =>
    planned("/api/delivery/assignments/{id}/{action}/", () => http.post(`/api/delivery/assignments/${id}/${action}/`)),
  pingLocation: (id: number, lat: number, lng: number, accuracy?: number) =>
    planned("/api/delivery/assignments/{id}/location/", () => http.post(`/api/delivery/assignments/${id}/location/`, { latitude: lat, longitude: lng, accuracy })),

  // Staff role dashboards
  staffMe: () => planned("/api/staff/me/", () => http.get<StaffMe>("/api/staff/me/")),

  // Online payment incentive
  paymentIncentive: () => planned("/api/payment-settings/incentive/", () => http.get<PaymentIncentive>("/api/payment-settings/incentive/")),
  savePaymentIncentive: (p: PaymentIncentive) =>
    planned("/api/payment-settings/incentive/", () => http.put<PaymentIncentive>("/api/payment-settings/incentive/", p)),

  // Nearby search
  nearby: (lat: number, lng: number, radius: number) =>
    planned("/api/public/restaurants/nearby/", () =>
      http.get<NearbyRestaurant[]>(
        "/api/public/restaurants/nearby/", { params: { lat, lng, radius }, skipAuth: true })),
};

/** TEMPORARY demo layer: demo account + Kozhikode restaurants. Remove with src/lib/demo. */
const isDemoSession = () => isDemoToken(customerSession.get()?.access);
const store = () => demoStore.get();
const save = (fn: (s: ReturnType<typeof demoStore.get>) => void) => { const s = store(); fn(s); demoStore.set(s); };
const later = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 250));

export const plannedApi: typeof realApi = {
  ...realApi,
  requestEmailOtp: (email) =>
    DEMO_ENABLED && email.trim().toLowerCase() === DEMO_CUSTOMER_EMAIL ? later({ detail: "Demo code sent" }) : realApi.requestEmailOtp(email),
  verifyEmailOtp: (email, code, name) => {
    if (!(DEMO_ENABLED && email.trim().toLowerCase() === DEMO_CUSTOMER_EMAIL)) return realApi.verifyEmailOtp(email, code, name);
    if (code.trim() !== DEMO_OTP) return Promise.reject(new Error("Wrong code. For the demo account use 123456."));
    return later({ access: DEMO_TOKEN, refresh: DEMO_TOKEN, customer: store().me });
  },
  me: () => (isDemoSession() ? later(store().me) : realApi.me()),
  updateMe: (p) => (isDemoSession() ? (save((s) => { s.me = { ...s.me, ...p }; }), later(store().me)) : realApi.updateMe(p)),
  myOrders: () => (isDemoSession() ? later(store().orders) : realApi.myOrders()),
  myOrder: (id) => (isDemoSession() ? later(store().orders.find((o) => o.id === id)!) : realApi.myOrder(id)),
  addresses: () => (isDemoSession() ? later(store().addresses) : realApi.addresses()),
  createAddress: (a) => {
    if (!isDemoSession()) return realApi.createAddress(a);
    let row!: CustomerAddress;
    save((s) => {
      row = { ...(a as CustomerAddress), id: Date.now(), is_default: s.addresses.length === 0 };
      s.addresses.push(row);
    });
    return later(row);
  },
  updateAddress: (id, a) => {
    if (!isDemoSession()) return realApi.updateAddress(id, a);
    save((s) => { s.addresses = s.addresses.map((x) => (x.id === id ? { ...x, ...a } : x)); });
    return later(store().addresses.find((x) => x.id === id)!);
  },
  deleteAddress: (id) => {
    if (!isDemoSession()) return realApi.deleteAddress(id);
    save((s) => {
      s.addresses = s.addresses.filter((x) => x.id !== id);
      if (s.addresses.length && !s.addresses.some((x) => x.is_default)) s.addresses[0].is_default = true;
    });
    return later(undefined as never);
  },
  setDefaultAddress: (id) => {
    if (!isDemoSession()) return realApi.setDefaultAddress(id);
    save((s) => { s.addresses = s.addresses.map((x) => ({ ...x, is_default: x.id === id })); });
    return later(store().addresses.find((x) => x.id === id)!);
  },
  reviewEligibility: (orderId) => {
    if (!isDemoSession()) return realApi.reviewEligibility(orderId);
    const o = store().orders.find((x) => x.id === orderId);
    return later(o && !o.reviewed ? { eligible: true } : { eligible: false, reason: "Already reviewed" });
  },
  submitVerifiedReview: (orderId, body) => {
    if (!isDemoSession()) return realApi.submitVerifiedReview(orderId, body);
    save((s) => { s.orders = s.orders.map((o) => (o.id === orderId ? { ...o, reviewed: true, can_review: false } : o)); });
    return later(undefined as never);
  },
  publicRestaurant: (id) => {
    const demo = demoNearby(11.2588, 75.7804).find((r) => r.id === id);
    return demo ? later(demo) : realApi.publicRestaurant(id);
  },
  nearby: async (lat, lng, radius) => {
    if (!DEMO_ENABLED) return realApi.nearby(lat, lng, radius);
    let real: Awaited<ReturnType<typeof realApi.nearby>> = [];
    try { real = await realApi.nearby(lat, lng, radius); } catch { /* server not ready — demo only */ }
    return [...real, ...demoNearby(lat, lng)];
  },
};

// Customer session (separate from owner/staff tokens)
const CK = "zen_customer_session";
export const customerSession = {
  get: (): { access: string; refresh: string; customer: CustomerMe } | null => {
    try { return JSON.parse(localStorage.getItem(CK) || "null"); } catch { return null; }
  },
  set: (v: { access: string; refresh: string; customer: CustomerMe }) => localStorage.setItem(CK, JSON.stringify(v)),
  clear: () => localStorage.removeItem(CK),
};
