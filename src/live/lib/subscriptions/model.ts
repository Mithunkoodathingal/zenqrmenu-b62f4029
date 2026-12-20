export const DAY = 86_400_000;
export const TIERS = ["starter", "growth", "pro"] as const;
export type Tier = (typeof TIERS)[number];
export type Cycle = "monthly" | "annual";
export const FEATURES = {
  qr: "QR menu",
  tables: "Table management",
  dinein: "Dine-in orders",
  menu: "Menu management",
  orders: "Order management",
  delivery: "Delivery",
  pickup: "Pickup",
  kitchen: "Kitchen Display System",
  inventory: "Inventory",
  recipes: "Recipes",
  branches: "Multi-branch",
  catering: "Catering",
  marketing: "Marketing",
  support: "Priority support",
};
export type Feature = keyof typeof FEATURES;
export const USAGE_LABELS = {
  tables: "Tables",
  branches: "Branches",
  staff: "Staff accounts",
  menu_items: "Menu items",
  orders: "Monthly orders",
  storage: "Storage (MB)",
  marketing: "Marketing campaigns",
  catering: "Catering enquiries",
};
export type Resource = keyof typeof USAGE_LABELS;
export type Usage = Record<Resource, number>;
export interface UsageMetric {
  used: number;
  limit: number | null;
}
export type LiveUsage = Partial<Record<Resource, UsageMetric>>;
export const REQUIRED: Record<Feature, Tier> = {
  qr: "starter",
  tables: "starter",
  dinein: "starter",
  menu: "starter",
  orders: "starter",
  delivery: "growth",
  pickup: "growth",
  kitchen: "growth",
  inventory: "growth",
  recipes: "growth",
  branches: "pro",
  catering: "pro",
  marketing: "pro",
  support: "pro",
};
export const PLANS: Record<
  Tier,
  { name: string; monthlyPaise: number; limits: Record<Resource, number | null> }
> = {
  starter: {
    name: "Starter",
    monthlyPaise: 99900,
    limits: {
      tables: 10,
      branches: 1,
      staff: 3,
      menu_items: 100,
      orders: 500,
      storage: 100,
      marketing: 0,
      catering: 0,
    },
  },
  growth: {
    name: "Growth",
    monthlyPaise: 249900,
    limits: {
      tables: 30,
      branches: 1,
      staff: 10,
      menu_items: 500,
      orders: 3000,
      storage: 1024,
      marketing: 0,
      catering: 0,
    },
  },
  pro: {
    name: "Pro",
    monthlyPaise: 499900,
    limits: {
      tables: null,
      branches: 10,
      staff: 50,
      menu_items: null,
      orders: null,
      storage: 10240,
      marketing: 50,
      catering: 500,
    },
  },
};
export const TRIAL = { days: 14, tier: "pro" as Tier, remindDays: 3 };
export const rank = (tier: Tier) => TIERS.indexOf(tier);
export const price = (tier: Tier, cycle: Cycle) =>
  PLANS[tier].monthlyPaise * (cycle === "annual" ? 10 : 1);
export const savings = (tier: Tier) => PLANS[tier].monthlyPaise * 2;
export const money = (paise: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 ? 2 : 0,
  }).format(paise / 100);
export function periodEnd(start: number, cycle: Cycle) {
  const d = new Date(start);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + (cycle === "annual" ? 12 : 1));
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.getTime();
}
export interface History {
  id: string;
  tier: Tier;
  cycle: Cycle;
  amount: number;
  at: number;
  status: "paid" | "failed" | "scheduled" | "trial";
  reference: string;
  kind: string;
}
export interface Subscription {
  version: 1;
  restaurantId: number;
  tier: Tier;
  cycle: Cycle;
  status: "trialing" | "active" | "expired";
  start: number;
  end: number;
  trialUsed: boolean;
  autoRenew: boolean;
  authorized: boolean;
  renewalFailed: boolean;
  scheduled: { tier: Tier; cycle: Cycle } | null;
  history: History[];
}
export function seedSubscription(restaurantId: number, now = Date.now()): Subscription {
  return {
    version: 1,
    restaurantId,
    tier: TRIAL.tier,
    cycle: "monthly",
    status: "trialing",
    start: now,
    end: now + TRIAL.days * DAY,
    trialUsed: true,
    autoRenew: false,
    authorized: false,
    renewalFailed: false,
    scheduled: null,
    history: [
      {
        id: `trial-${restaurantId}`,
        tier: TRIAL.tier,
        cycle: "monthly",
        amount: 0,
        at: now,
        status: "trial",
        reference: "No payment required",
        kind: "Trial started",
      },
    ],
  };
}
export const active = (s: Subscription, now = Date.now()) => s.status !== "expired" && (s.end <= 0 || s.end > now);
export const hasFeature = (s: Subscription, feature: Feature, now = Date.now()) =>
  active(s, now) && rank(s.status === "trialing" ? TRIAL.tier : s.tier) >= rank(REQUIRED[feature]);
export function capacity(s: Subscription, resource: Resource, used: number, now = Date.now()) {
  const limit = PLANS[s.status === "trialing" ? TRIAL.tier : s.tier].limits[resource];
  return {
    used,
    limit,
    remaining: limit === null ? null : Math.max(0, limit - used),
    allowed: active(s, now) && (limit === null || used < limit),
    percent:
      limit === null ? 0 : limit === 0 ? (used ? 100 : 0) : Math.min(100, (used / limit) * 100),
  };
}
export function payment(
  s: Subscription,
  tier: Tier,
  cycle: Cycle,
  success: boolean,
  now = Date.now(),
  kind = "Plan purchase",
): Subscription {
  const entry: History = {
    id: `invoice-${now}-${s.history.length}`,
    tier,
    cycle,
    amount: price(tier, cycle),
    at: now,
    status: success ? "paid" : "failed",
    reference: `SIM-${now}-${s.history.length}`,
    kind,
  };
  if (!success)
    return { ...s, history: [entry, ...s.history], renewalFailed: kind.includes("renewal") };
  const start = kind.includes("renewal") && s.end > now ? s.end : now;
  return {
    ...s,
    tier,
    cycle,
    status: "active",
    start,
    end: periodEnd(start, cycle),
    scheduled: kind.includes("renewal") && s.end > now ? s.scheduled : null,
    renewalFailed: false,
    history: [entry, ...s.history],
  };
}
export function scheduleDowngrade(
  s: Subscription,
  tier: Tier,
  cycle: Cycle,
  now = Date.now(),
): Subscription {
  if (s.status !== "active" || !active(s, now) || rank(tier) >= rank(s.tier))
    throw new Error("Only a lower paid plan can be scheduled.");
  return {
    ...s,
    scheduled: { tier, cycle },
    history: [
      {
        id: `scheduled-${now}`,
        tier,
        cycle,
        amount: price(tier, cycle),
        at: now,
        status: "scheduled",
        reference: "No payment taken",
        kind: "Downgrade scheduled",
      },
      ...s.history,
    ],
  };
}
export function reconcile(s: Subscription, now = Date.now()): Subscription {
  if (s.end <= 0 || s.end > now || s.status === "expired") return s;
  if (s.status === "active" && s.autoRenew && s.authorized && !s.renewalFailed) {
    const target = s.scheduled ?? { tier: s.tier, cycle: s.cycle };
    return payment(s, target.tier, target.cycle, true, now, "Automatic renewal (simulated)");
  }
  const failed =
    s.status === "active" && s.autoRenew && s.authorized && s.renewalFailed
      ? payment(
          s,
          s.scheduled?.tier ?? s.tier,
          s.scheduled?.cycle ?? s.cycle,
          false,
          now,
          "Automatic renewal (simulated)",
        )
      : s;
  return {
    ...failed,
    status: "expired",
    tier: s.scheduled?.tier ?? s.tier,
    cycle: s.scheduled?.cycle ?? s.cycle,
    scheduled: null,
  };
}
export const TAB_FEATURES: Record<string, Feature> = {
  menu: "menu",
  orders: "orders",
  qr: "tables",
  dispatch: "delivery",
  delivery: "delivery",
  partners: "delivery",
  wallet: "delivery",
  kitchen: "kitchen",
  inventory: "inventory",
  recipes: "recipes",
  branches: "branches",
  catering: "catering",
  marketing: "marketing",
  coupons: "marketing",
};
