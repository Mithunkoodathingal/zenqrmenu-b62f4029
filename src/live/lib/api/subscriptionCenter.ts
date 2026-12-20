import { apiClient } from "@live/lib/apiClient";
import { DEMO_FORCED } from "@live/lib/runtimeConfig";
import { PLANS, type Subscription, type Tier, type Cycle, type Resource, type LiveUsage } from "@live/lib/subscriptions/model";
const P = {
  currentPlan: "/subscription/api/current/",
  usage: "/subscription/api/usage/",
  invoices: "/subscription/api/invoices/",
  upgrade: "/subscription/api/upgrade/",
  cancel: "/subscription/api/cancel/",
};
// Mutations are deliberately demo-only until the Django payment contract is implemented.
function simulate<T>(path: string, body: unknown = {}) {
  if (!DEMO_FORCED)
    return Promise.reject(
      new Error("Subscription billing is not configured for live payments yet."),
    );
  return apiClient.post<T>(path, body);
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
  const status: Subscription["status"] = statusValue.includes("trial") ? "trialing" : (statusValue.includes("expired") || statusValue.includes("inactive") ? "expired" : "active");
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
  purchase: (plan: Tier, cycle: Cycle, outcome: "success" | "failure") =>
    simulate<Subscription>(P.upgrade, { plan, cycle, outcome }),
  downgrade: (plan: Tier, cycle: Cycle) =>
    simulate<Subscription>("/subscription/api/downgrade/", { plan, cycle }),
  renew: (outcome: "success" | "failure") =>
    simulate<Subscription>("/subscription/api/renew/", { outcome }),
  renewal: (enabled: boolean, outcome: "success" | "failure") =>
    simulate<Subscription>("/subscription/api/renewal-settings/", { enabled, outcome }),
  startTrial: () => simulate<Subscription>("/subscription/api/trial/"),
  scenario: (action: string, outcome: "success" | "failure" = "success") =>
    simulate<Subscription>("/subscription/api/demo-clock/", { action, outcome }),
  cancel: () => simulate<Subscription>(P.cancel),
};
