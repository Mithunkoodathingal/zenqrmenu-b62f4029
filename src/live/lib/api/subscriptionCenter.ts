import { apiClient } from "@live/lib/apiClient";
import { PLANS, type Subscription, type Tier, type Cycle, type Resource, type LiveUsage } from "@live/lib/subscriptions/model";
const P = {
  currentPlan: "/subscription/api/current/",
  usage: "/subscription/api/usage/",
  invoices: "/subscription/api/invoices/",
  upgrade: "/subscription/api/upgrade/",
  cancel: "/subscription/api/cancel/",
};
type RazorpayOrder = { order_id: string; razorpay_order_id: string; amount: number; currency: string; key: string; plan: string; cycle: Cycle; free?: boolean; success?: boolean; message?: string };
type RazorpayResult = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type RazorpayOptions = {
  key: string; amount: number; currency: string; name: string; description: string; order_id: string;
  theme?: { color: string }; modal?: { ondismiss?: () => void };
  handler: (result: RazorpayResult) => void;
};
declare global { interface Window { Razorpay?: new (options: RazorpayOptions) => { open: () => void; on: (event: string, callback: (result: unknown) => void) => void }; } }

async function loadRazorpay() {
  if (window.Razorpay) return;
  await new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-razorpay-checkout="true"]');
    const script = existing ?? document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpayCheckout = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load Razorpay Checkout. Check your connection and try again."));
    if (!existing) document.body.appendChild(script);
  });
  if (!window.Razorpay) throw new Error("Razorpay Checkout did not initialize.");
}

async function purchasePlan(plan: Tier, cycle: Cycle) {
  const order = await apiClient.post<RazorpayOrder>(P.upgrade, { plan, cycle });
  if (order.free || order.success) return order;
  await loadRazorpay();
  return await new Promise<RazorpayResult>((resolve, reject) => {
    const RazorpayConstructor = window.Razorpay;
    if (!RazorpayConstructor) { reject(new Error("Razorpay Checkout is unavailable.")); return; }
    const checkout = new RazorpayConstructor({
      key: order.key, amount: order.amount, currency: order.currency,
      name: "OrbitDine", description: `${order.plan} subscription (${cycle})`,
      order_id: order.razorpay_order_id, theme: { color: "#ea580c" },
      modal: { ondismiss: () => reject(new Error("Payment was cancelled. No subscription change was made.")) },
      handler: async (result) => {
        try {
          const verified = await apiClient.post<{ success: boolean; message?: string }>("/subscription/api/verify/", result);
          if (!verified.success) throw new Error(verified.message || "Payment verification failed.");
          resolve(result);
        } catch (error) { reject(error); }
      },
    });
    checkout.on("payment.failed", (failure: unknown) => {
      const description = (failure as { error?: { description?: string } })?.error?.description;
      reject(new Error(description || "Payment failed. Your existing subscription is unchanged."));
    });
    checkout.open();
  });
}
type AnyRecord = Record<string, unknown>;
const record = (value: unknown): AnyRecord =>
  value && typeof value === "object" && !Array.isArray(value) ? value as AnyRecord : {};
const first = (...values: unknown[]) => values.find((value) => value !== undefined && value !== null && value !== "");
const asDate = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value < 10_000_000_000 ? value * 1000 : value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};
const asBool = (value: unknown, fallback = false) =>
  typeof value === "boolean" ? value : fallback;
const asTier = (label: unknown): Tier => {
  const value = String(label ?? "").toLowerCase();
  if (value.includes("pro") || value.includes("enterprise")) return "pro";
  if (value.includes("growth") || value.includes("standard")) return "growth";
  return "starter";
};
export function normalizeCurrentPlan(payload: unknown): Subscription {
  const raw = record(payload);
  const planValue = first(raw.plan, raw.plan_name, record(raw.plan).name, raw.name);
  const resolvedTier = asTier(first(raw.tier, planValue));
  const planLabel = planValue === undefined
    ? PLANS[resolvedTier].name
    : typeof planValue === "string" ? planValue : String(record(planValue).name ?? PLANS[resolvedTier].name);
  const statusValue = String(first(raw.status, raw.subscription_status, raw.is_active === false ? "expired" : "active")).toLowerCase();
  const status: Subscription["status"] = statusValue.includes("trial") ? "trialing" : (statusValue.includes("expired") || statusValue.includes("inactive") || statusValue.includes("past_due") ? "expired" : "active");
  const start = asDate(first(raw.started_at, raw.start, raw.start_date, raw.created_at)) ?? Date.now();
  const end = asDate(first(raw.renews_at, raw.ends_at, raw.end, raw.expiry_date, raw.expires_at));
  const cycleValue = String(first(raw.cycle, raw.billing_cycle, raw.interval, "monthly")).toLowerCase();
  const historyRaw = Array.isArray(raw.history) ? raw.history : [];
  const history = historyRaw.flatMap((entry, index) => {
    const h = record(entry);
    const tier = asTier(first(h.plan, h.plan_name, h.tier, planLabel));
    const at = asDate(first(h.at, h.created_at, h.date));
    if (!at) return [];
    return [{
      id: String(first(h.id, `history-${index}-${at}`)),
      tier,
      cycle: String(first(h.cycle, h.billing_cycle, "monthly")).toLowerCase().includes("annual") ? "annual" as const : "monthly" as const,
      amount: Number(first(h.amount_paise, h.amount, 0)) || 0,
      at,
      status: (["paid", "failed", "scheduled", "trial"].includes(String(h.status)) ? String(h.status) : "paid") as "paid" | "failed" | "scheduled" | "trial",
      reference: String(first(h.reference, h.transaction_id, h.id, "—")),
      kind: String(first(h.kind, h.description, "Subscription activity")),
    }];
  });
  return {
    version: 1,
    restaurantId: Number(first(raw.restaurant_id, raw.restaurant, raw.restaurantId, 0)) || 0,
    tier: asTier(first(raw.tier, planLabel)),
    cycle: cycleValue.includes("annual") || cycleValue.includes("year") ? "annual" : "monthly",
    status,
    start,
    end,
    trialUsed: asBool(raw.trial_used, status === "trialing"),
    autoRenew: asBool(first(raw.auto_renew, raw.autoRenew), false),
    authorized: asBool(first(raw.authorized, raw.renewal_authorized), false),
    renewalFailed: asBool(first(raw.renewal_failed, raw.renewalFailed), false),
    scheduled: raw.scheduled && typeof raw.scheduled === "object"
      ? { tier: asTier(record(raw.scheduled).tier), cycle: String(record(raw.scheduled).cycle).toLowerCase().includes("annual") ? "annual" : "monthly" }
      : null,
    history,
    planLabel,
  };
}
const USAGE_KEYS: Partial<Record<string, Resource>> = {
  tables: "tables", branches: "branches", staff: "staff", staff_accounts: "staff",
  menu_items: "menu_items", orders: "orders", monthly_orders: "orders",
  storage: "storage", marketing: "marketing", marketing_campaigns: "marketing",
  catering: "catering", catering_enquiries: "catering",
};
export function normalizeUsage(payload: unknown): LiveUsage {
  const raw = record(payload);
  const source = record(raw.usage ?? raw);
  const result: LiveUsage = {};
  for (const [key, value] of Object.entries(source)) {
    const resource = USAGE_KEYS[key];
    if (!resource) continue;
    const metric = record(value);
    const usedRaw = first(metric.used, metric.used_mb, metric.count, value);
    const limitRaw = metric.limit !== undefined ? metric.limit : metric.limit_mb !== undefined ? metric.limit_mb : metric.max;
    const used = Number(usedRaw);
    const limit = limitRaw === null || limitRaw === undefined || limitRaw === "" ? null : Number(limitRaw);
    if (Number.isFinite(used)) result[resource] = {
      used,
      ...(limitRaw !== undefined && limitRaw !== null && limitRaw !== "" ? { limit: Number.isFinite(limit) ? limit : null } : {}),
    };
  }
  return result;
}
export const subscriptionCenterApi = {
  currentPlan: async () => normalizeCurrentPlan(await apiClient.get<unknown>(P.currentPlan)),
  usage: async () => normalizeUsage(await apiClient.get<unknown>(P.usage)),
  invoices: () => apiClient.get<Subscription["history"]>(P.invoices),
  purchase: (plan: Tier, cycle: Cycle) => purchasePlan(plan, cycle),
  downgrade: (_plan: Tier, _cycle: Cycle) => apiClient.post(P.cancel),
  cancel: () => apiClient.post(P.cancel),
};
