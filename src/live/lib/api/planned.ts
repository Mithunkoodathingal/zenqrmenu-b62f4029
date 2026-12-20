/**
 * Planned endpoints (Phase D backend). The frontend calls these real URLs;
 * until the server ships them they return 404/405/501 and screens show an
 * honest "not available yet on the server" state. No mock data, ever.
 */
import axios from "axios";
import { demoOrderBranch, recordDemoReview } from "@live/lib/demo/owner/routes";
import { loadDB as loadOwnerDB } from "@live/lib/demo/owner/db";
import { http } from "@live/api/client";
import type { NearbyRestaurant } from "@live/lib/api/delivery";
import type { CateringPackage, CateringEnquiry } from "@live/lib/api/catering";
import { DEMO_ENABLED, DEMO_DISCOVERY, DEMO_OTP, DEMO_CUSTOMER_EMAIL, DEMO_PASSWORD, isDemoEmail, demoNearby, demoStore, demoTokenFor, isDemoToken, demoDinerOrders } from "@live/lib/demo/demoData";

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
export interface CustomerMe {
  id: number; name: string; email: string; phone?: string; email_verified: boolean;
  /** Marketing consent; turning it on records `marketing_consent_at` server-side. */
  marketing_opt_in?: boolean; marketing_consent_at?: string | null;
  photo_url?: string | null;
}
export type OtpIntent = "login" | "register";
export interface RegisterExtras { phone?: string; marketing_opt_in?: boolean }
export interface CustomerAddress {
  id: number; label: string; recipient_name: string; phone: string; house: string; street?: string; area?: string;
  city: string; state?: string; postal_code?: string; latitude?: number | string | null; longitude?: number | string | null;
  is_default: boolean; full_address?: string;
}
export interface CustomerOrderSummary {
  id: number; order_number?: string; restaurant_name: string; order_type: string;
  status: string; total_price: number | string; created_at: string; can_review: boolean; reviewed: boolean;
  /** Code the diner shows at handover; the order finishes only after it is confirmed. */
  handover_code?: string | null; handover_confirmed?: boolean | null; is_test_order?: boolean;
  /** "porter" when the code comes from Porter's booking and its driver will ask for it. */
  handover_code_source?: "orbitdine" | "porter" | null;
}
export interface ReviewEligibility {
  eligible: boolean; reason?: string; existing_review_id?: number | null; editable_until?: string | null;
  /** Branch that served the order; the review is stored against it. */
  branch_id?: number | null; branch_name?: string | null;
}
export interface BranchRow {
  id: number; name: string; city?: string; address?: string; phone?: string; is_active: boolean; is_main?: boolean; tables?: number;
  payment?: { key_id: string; merchant: string; source: "branch" | "parent" | "parent_fallback" };
}
export interface BranchItemOverride { food_item: number; branch: number; is_available?: boolean | null; price?: number | null }
export interface BranchCategoryOverride { category: number; branch: number; is_available: boolean }
export interface RecipeLine { id?: number; inventory_item: number; inventory_item_name?: string; quantity: number; unit: string }
export interface Recipe {
  id: number; food_item: number; food_item_name: string; lines: RecipeLine[]; version: number;
  cost_per_portion?: number; portions_available?: number | null; updated_at?: string;
}
export interface BranchPaymentAccount {
  branch_id: number; branch_name: string; mode: "inherit" | "own"; razorpay_key_id: string; has_key_secret: boolean;
  verified: boolean; verified_at: string | null; merchant_name: string | null; environment: "test" | "live";
  routes_to: { key_id: string; merchant: string; source: "branch" | "parent" | "parent_fallback" };
}
export interface ReconciliationRow {
  order_id: number; order_number: string; branch_id: number; branch_name: string; amount: number; account: string; expected_account: string;
  razorpay_payment_id?: string; settlement_status: "settled" | "pending" | "mismatch"; created_at: string;
}
export interface Reconciliation {
  rows: ReconciliationRow[];
  summary: { total: number; settled: number; pending: number; mismatch: number; by_account: { account: string; amount: number; count: number }[] };
}
export interface MarketingCustomer {
  id: number; name: string; email: string; phone?: string; marketing_opt_in: boolean; unsubscribed_at: string | null;
  can_email: boolean; orders: number; spend: number; last_order_at: string | null;
}
export type CampaignAudience = "all_opted_in" | "selected" | "recent";
export interface Campaign {
  id: number; name: string; subject: string; body: string; audience: CampaignAudience; customer_emails: string[];
  coupon_id: number | null; status: "draft" | "sent"; sent_at: string | null; recipients: string[]; skipped: number; created_at: string;
}
export interface AudiencePreview { recipients: string[]; skipped: number; skipped_reasons: { email: string; reason: string }[] }
export interface PublicOffer { code: string; description: string; discount_type: string; value: number; minimum_order_amount: number; audience: string; personal: boolean }
export interface DeliveryAssignmentRow {
  id: number; order_id: number; order_number?: string; customer_name?: string; customer_phone?: string;
  address?: string; status: "assigned" | "started" | "delivered" | "cancelled"; total_price?: number | string;
}
export interface StaffMe { id: number; name: string; role: string; restaurant_id: number; branch_id?: number | null; branch_name?: string | null }
export interface PaymentIncentive { enabled: boolean; type: "percent" | "fixed"; value: number; max_discount?: number | null; min_order?: number | null; order_types: string[] }

const CUST = "/api/customers";
/** Customer endpoints use the customer's own token, never the owner's. */
const co = () => {
  const t = customerSession.get()?.access;
  return { skipAuth: true, headers: t ? { Authorization: `Bearer ${t}` } : {} };
};

const realApi = {
  customerReceipt: (id: number | string) => planned("/payments/receipt/{id}/", () => http.get<{ invoice_number?: string; total?: number; total_amount?: number; currency?: string; invoice_date?: string }>(`/payments/receipt/${id}/`, co())),
  // Proposed owner catering contract, pending Django deployment; never use customer auth here.
  ownerCateringEnquiries: () => planned("/menu/api/catering/owner/enquiries/", () => http.get<CateringEnquiry[]>("/menu/api/catering/owner/enquiries/")),
  ownerCateringPackages: () => planned("/menu/api/catering/owner/packages/", () => http.get<CateringPackage[]>("/menu/api/catering/owner/packages/")),
  saveOwnerCateringPackage: (body: CateringPackage) => planned("/menu/api/catering/owner/packages/", () => body.id ? http.patch<CateringPackage>(`/menu/api/catering/owner/packages/${body.id}/`, body) : http.post<CateringPackage>("/menu/api/catering/owner/packages/", body)),
  deleteOwnerCateringPackage: (id: number) => planned("/menu/api/catering/owner/packages/{id}/", () => http.delete(`/menu/api/catering/owner/packages/${id}/`)),
  updateOwnerCateringEnquiry: (id: number, body: { status: CateringEnquiry["status"]; quoted_total?: number }) => planned("/menu/api/catering/owner/enquiries/{id}/", () => http.patch<CateringEnquiry>(`/menu/api/catering/owner/enquiries/${id}/`, body)),
  publicRestaurant: (id: number) => planned("/api/public/restaurants/{id}/", () => http.get<NearbyRestaurant>(`/api/public/restaurants/${id}/`, { skipAuth: true })),
  // Customer auth (email OTP — approved decision)
  /** `register` fails if the email already has an account; `login` fails if it doesn't. */
  requestEmailOtp: (email: string, intent: OtpIntent = "login") =>
    planned(`${CUST}/auth/email/request-otp/`, () => http.post<{ detail: string }>(`${CUST}/auth/email/request-otp/`, { email, intent }, { skipAuth: true })),
  verifyEmailOtp: (email: string, code: string, name?: string, extras?: RegisterExtras) =>
    planned(`${CUST}/auth/email/verify-otp/`, () =>
      http.post<{ access: string; refresh: string; customer: CustomerMe }>(`${CUST}/auth/email/verify-otp/`, { email, code, name, ...extras }, { skipAuth: true })),
  // Permanent diner accounts: password login; the email code is only for activating a new account.
  register: (b: { name: string; email: string; password: string; phone?: string; marketing_opt_in?: boolean }) =>
    planned(`${CUST}/auth/register/`, () => http.post<{ detail: string; expires_minutes?: number }>(`${CUST}/auth/register/`, b, { skipAuth: true })),
  verifyEmail: (email: string, code: string) =>
    planned(`${CUST}/auth/verify-email/`, () => http.post<{ access: string; refresh: string; customer: CustomerMe }>(`${CUST}/auth/verify-email/`, { email, code }, { skipAuth: true })),
  resendCode: (email: string) =>
    planned(`${CUST}/auth/resend-code/`, () => http.post<{ detail: string }>(`${CUST}/auth/resend-code/`, { email }, { skipAuth: true })),
  login: (email: string, password: string) =>
    planned(`${CUST}/auth/login/`, () => http.post<{ access: string; refresh: string; customer: CustomerMe }>(`${CUST}/auth/login/`, { email, password }, { skipAuth: true })),
  forgotPassword: (email: string) =>
    planned(`${CUST}/auth/password/forgot/`, () => http.post<{ detail: string }>(`${CUST}/auth/password/forgot/`, { email }, { skipAuth: true })),
  resetPassword: (uid: string, token: string, password: string) =>
    planned(`${CUST}/auth/password/reset/`, () => http.post<{ detail: string }>(`${CUST}/auth/password/reset/`, { uid, token, password }, { skipAuth: true })),
  changePassword: (current_password: string, new_password: string) =>
    planned(`${CUST}/me/password/`, () => http.post<{ detail: string }>(`${CUST}/me/password/`, { current_password, new_password }, co())),
  /** Multipart upload of the signed-in customer's photo (`profile_photo`); null removes it. */
  uploadMyPhoto: (file: File | null) =>
    planned(`${CUST}/me/`, () => {
      if (!file) return http.patch<CustomerMe>(`${CUST}/me/`, { profile_photo: null }, co());
      const fd = new FormData(); fd.append("profile_photo", file);
      return http.patch<CustomerMe>(`${CUST}/me/`, fd, co());
    }),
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
  submitVerifiedReview: (orderId: number, body: { rating: number; comment: string; branch?: number | string }) =>
    planned(`${CUST}/me/orders/{id}/review/`, () => http.post(`${CUST}/me/orders/${orderId}/review/`, body, co())),

  // Branches (shared menu + per-branch overrides — approved decision)
  branches: () => planned("/api/branches/", () => http.get<BranchRow[]>("/api/branches/")),
  createBranch: (b: Partial<BranchRow>) => planned("/api/branches/", () => http.post<BranchRow>("/api/branches/", b)),
  updateBranch: (id: number, b: Partial<BranchRow>) => planned("/api/branches/{id}/", () => http.patch<BranchRow>(`/api/branches/${id}/`, b)),
  deleteBranch: (id: number) => planned("/api/branches/{id}/", () => http.delete(`/api/branches/${id}/`)),
  branchOverrides: (branchId: number) =>
    planned("/api/branches/{id}/menu-overrides/", () => http.get<BranchItemOverride[]>(`/api/branches/${branchId}/menu-overrides/`)),
  saveBranchOverride: (branchId: number, o: { food_item: number; is_available: boolean | null; price: number | null }) =>
    planned("/api/branches/{id}/menu-overrides/", () => http.put<BranchItemOverride[]>(`/api/branches/${branchId}/menu-overrides/`, o)),
  branchCategoryOverrides: (branchId: number) =>
    planned("/api/branches/{id}/category-overrides/", () => http.get<BranchCategoryOverride[]>(`/api/branches/${branchId}/category-overrides/`)),
  saveBranchCategoryOverride: (branchId: number, o: { category: number; is_available: boolean }) =>
    planned("/api/branches/{id}/category-overrides/", () => http.put<BranchCategoryOverride[]>(`/api/branches/${branchId}/category-overrides/`, o)),

  // Branch payments: inherit the parent Razorpay account or use the branch's own
  branchPaymentAccounts: () => planned("/api/branches/payment-accounts/", () => http.get<BranchPaymentAccount[]>("/api/branches/payment-accounts/")),
  saveBranchPaymentAccount: (branchId: number, body: { mode: "inherit" | "own"; razorpay_key_id?: string; razorpay_key_secret?: string; environment?: "test" | "live" }) =>
    planned("/api/branches/{id}/payment-account/", () => http.put<BranchPaymentAccount>(`/api/branches/${branchId}/payment-account/`, body)),
  verifyBranchPaymentAccount: (branchId: number) =>
    planned("/api/branches/{id}/payment-account/verify/", () => http.post<BranchPaymentAccount & { message?: string }>(`/api/branches/${branchId}/payment-account/verify/`)),
  reconciliation: (branchId?: number) =>
    planned("/api/payments/reconciliation/", () => http.get<Reconciliation>("/api/payments/reconciliation/", { params: { branch: branchId } })),
  runReconciliation: () => planned("/api/payments/reconciliation/run/", () => http.post<{ updated: number }>("/api/payments/reconciliation/run/")),
  resolveReconciliation: (orderId: number) =>
    planned("/api/payments/reconciliation/{id}/resolve/", () => http.post(`/api/payments/reconciliation/${orderId}/resolve/`)),

  // Marketing: consent-aware email campaigns + targeted offers
  marketingCustomers: () => planned("/api/marketing/customers/", () => http.get<MarketingCustomer[]>("/api/marketing/customers/")),
  campaigns: () => planned("/api/marketing/campaigns/", () => http.get<Campaign[]>("/api/marketing/campaigns/")),
  previewAudience: (audience: CampaignAudience, customer_emails: string[]) =>
    planned("/api/marketing/campaigns/preview/", () => http.post<AudiencePreview>("/api/marketing/campaigns/preview/", { audience, customer_emails })),
  saveCampaign: (c: Partial<Campaign>) => planned("/api/marketing/campaigns/", () =>
    c.id ? http.patch<Campaign>(`/api/marketing/campaigns/${c.id}/`, c) : http.post<Campaign>("/api/marketing/campaigns/", c)),
  deleteCampaign: (id: number) => planned("/api/marketing/campaigns/{id}/", () => http.delete(`/api/marketing/campaigns/${id}/`)),
  sendCampaign: (id: number) => planned("/api/marketing/campaigns/{id}/send/", () => http.post<Campaign & { demo_note?: string }>(`/api/marketing/campaigns/${id}/send/`)),
  unsubscribeInfo: (token: string) => planned("/api/marketing/unsubscribe/{token}/", () =>
    http.get<{ email: string; restaurant?: string; unsubscribed: boolean }>(`/api/marketing/unsubscribe/${encodeURIComponent(token)}/`, { skipAuth: true })),
  unsubscribe: (token: string) => planned("/api/marketing/unsubscribe/{token}/", () =>
    http.post<{ email: string; unsubscribed: boolean }>(`/api/marketing/unsubscribe/${encodeURIComponent(token)}/`, {}, { skipAuth: true })),
  unsubscribeLink: (email: string) => planned("/api/marketing/unsubscribe-link/{email}/", () =>
    http.get<{ url: string }>(`/api/marketing/unsubscribe-link/${encodeURIComponent(email)}/`)),
  /** Public offers on a restaurant menu; signed-in diners also see member/personal offers. */
  publicOffers: (restaurantId: number) => planned("/api/public/restaurants/{id}/offers/", () =>
    http.get<{ offers: PublicOffer[]; locked_count: number }>(`/api/public/restaurants/${restaurantId}/offers/`, co())),

  // Recipes (stock reserved on confirm, deducted on complete, released on cancel)
  recipes: () => planned("/api/recipes/", () => http.get<Recipe[]>("/api/recipes/")),
  saveRecipe: (foodItemId: number, lines: RecipeLine[]) =>
    planned("/api/recipes/", () => http.put<Recipe>(`/api/recipes/${foodItemId}/`, { lines })),
  recipesForBranch: (branchId?: number | string) => planned("/api/recipes/", () => http.get<Recipe[]>("/api/recipes/", { params: { branch: branchId } })),
  deleteRecipe: (foodItemId: number) => planned("/api/recipes/{id}/", () => http.delete(`/api/recipes/${foodItemId}/`)),

  // Delivery staff + live tracking
  myDeliveries: () => planned("/api/delivery/my-assignments/", () => http.get<DeliveryAssignmentRow[]>("/api/delivery/my-assignments/")),
  /** "delivered" must carry the diner's 4-digit handover code; the server refuses it otherwise. */
  setDeliveryState: (id: number, action: "start" | "delivered", handoverCode?: string) =>
    planned("/api/delivery/assignments/{id}/{action}/", () => http.post(`/api/delivery/assignments/${id}/${action}/`, handoverCode ? { handover_code: handoverCode } : undefined)),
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
  // In the demo every email signs in / registers locally with code 123456.
  requestEmailOtp: (email, intent = "login") => {
    if (!isDemoEmail(email)) return realApi.requestEmailOtp(email, intent);
    const known = demoStore.exists(email);
    if (intent === "login" && !known) return Promise.reject(new Error("No account for this email yet. Create one instead."));
    if (intent === "register" && known) return Promise.reject(new Error("This email already has an account. Sign in instead."));
    return later({ detail: "Demo code sent" });
  },
  verifyEmailOtp: (email, code, name, extras) => {
    if (!isDemoEmail(email)) return realApi.verifyEmailOtp(email, code, name, extras);
    if (code.trim() !== DEMO_OTP) return Promise.reject(new Error("Wrong code. In the demo the code is 123456."));
    const e = email.trim().toLowerCase();
    const s = demoStore.exists(e) ? demoStore.get(e)
      : demoStore.register({ email: e, name: (name ?? "").trim() || e.split("@")[0], phone: extras?.phone?.trim(), marketing_opt_in: !!extras?.marketing_opt_in });
    const t = demoTokenFor(e);
    return later({ access: t, refresh: t, customer: s.me });
  },
  uploadMyPhoto: async (file) => {
    if (!isDemoSession()) return realApi.uploadMyPhoto(file);
    const url = file ? await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(file); }) : null;
    save((s) => { s.me = { ...s.me, photo_url: url }; });
    return later(store().me);
  },
  // Only the demo email is answered in the browser; every other email reaches the real server.
  register: (b) => (isDemoEmail(b.email) ? Promise.reject(new Error("This email already has an account. Sign in instead.")) : realApi.register(b)),
  verifyEmail: (email, code) => (isDemoEmail(email) ? Promise.reject(new Error("The demo account is already verified.")) : realApi.verifyEmail(email, code)),
  resendCode: (email) => (isDemoEmail(email) ? later({ detail: "Demo account is already verified." }) : realApi.resendCode(email)),
  login: (email, password) => {
    if (!isDemoEmail(email)) return realApi.login(email, password);
    if (password !== DEMO_PASSWORD) return Promise.reject(new Error("Email or password is incorrect."));
    const e = DEMO_CUSTOMER_EMAIL; const s = demoStore.get(e); const t = demoTokenFor(e);
    return later({ access: t, refresh: t, customer: s.me });
  },
  forgotPassword: (email) => (isDemoEmail(email) ? later({ detail: `The demo password is ${DEMO_PASSWORD}.` }) : realApi.forgotPassword(email)),
  changePassword: (c, n) => (isDemoSession() ? Promise.reject(new Error("The demo account's password can't be changed.")) : realApi.changePassword(c, n)),
  me: () => (isDemoSession() ? later(store().me) : realApi.me()),
  updateMe: (p) => (isDemoSession() ? (save((s) => {
    const consentAt = p.marketing_opt_in === undefined ? s.me.marketing_consent_at : p.marketing_opt_in ? (s.me.marketing_opt_in ? s.me.marketing_consent_at : new Date().toISOString()) : null;
    s.me = { ...s.me, ...p, marketing_consent_at: consentAt };
  }), later(store().me)) : realApi.updateMe(p)),
  myOrders: () => (isDemoSession() ? later([
    ...demoDinerOrders().map((o) => ({
      id: Number(o.id), order_number: String(o.order_number), restaurant_name: String(o.restaurant_name ?? ""), order_type: String(o.order_type),
      status: String(o.status), total_price: Number(o.total_price ?? 0), created_at: String(o.created_at), can_review: false, reviewed: false,
      handover_code: (o.handover_code as string) ?? null, handover_confirmed: !!o.handover_confirmed, is_test_order: true,
    })).reverse(),
    ...store().orders,
  ]) : realApi.myOrders()),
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
    const served = demoOrderBranch(orderId);
    if (served) {
      const done = loadOwnerDB().reviews.some((r) => Number(r.order_id) === orderId);
      return later(done ? { eligible: false, reason: "You already reviewed this order.", branch_id: served.id, branch_name: served.name } : { eligible: true, branch_id: served.id, branch_name: served.name });
    }
    return later(o && !o.reviewed ? { eligible: true } : { eligible: false, reason: "Already reviewed" });
  },
  submitVerifiedReview: (orderId, body) => {
    if (!isDemoSession()) return realApi.submitVerifiedReview(orderId, body);
    save((s) => { s.orders = s.orders.map((o) => (o.id === orderId ? { ...o, reviewed: true, can_review: false } : o)); });
    // The review is filed under the branch that served the order, never the whole brand.
    recordDemoReview(orderId, body, store().me?.name);
    return later(undefined as never);
  },
  publicRestaurant: (id) => {
    const demo = DEMO_DISCOVERY ? demoNearby(11.2588, 75.7804).find((r) => r.id === id) : undefined;
    return demo ? later(demo) : realApi.publicRestaurant(id);
  },
  nearby: async (lat, lng, radius) => {
    if (!DEMO_DISCOVERY) return realApi.nearby(lat, lng, radius);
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
