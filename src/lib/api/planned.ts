/**
 * Planned endpoints (Phase D backend). The frontend calls these real URLs;
 * until the server ships them they return 404/405/501 and screens show an
 * honest "not available yet on the server" state. No mock data, ever.
 */
import axios from "axios";
import { http } from "@/api/client";
import type { NearbyRestaurant } from "@/lib/api/delivery";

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

export const plannedApi = {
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

// Customer session (separate from owner/staff tokens)
const CK = "zen_customer_session";
export const customerSession = {
  get: (): { access: string; refresh: string; customer: CustomerMe } | null => {
    try { return JSON.parse(localStorage.getItem(CK) || "null"); } catch { return null; }
  },
  set: (v: { access: string; refresh: string; customer: CustomerMe }) => localStorage.setItem(CK, JSON.stringify(v)),
  clear: () => localStorage.removeItem(CK),
};
