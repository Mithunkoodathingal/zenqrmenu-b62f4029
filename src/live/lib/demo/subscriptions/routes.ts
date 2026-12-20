import {
  active,
  capacity,
  payment,
  price,
  scheduleDowngrade,
  seedSubscription,
  rank,
  PLANS,
  TIERS,
  type Tier,
  type Cycle,
  type Resource,
  type Subscription,
} from "@live/lib/subscriptions/model";
import { loadSubscription, saveSubscription, usageSnapshot } from "./store";
import type { DemoRequest, DemoResponse } from "../owner/routes";
export function handleSubscription(req: DemoRequest): DemoResponse | null {
  if (!req.path.startsWith("/subscription/api/")) return null;
  const s = loadSubscription();
  const u = usageSnapshot();
  const ok = (data: unknown): DemoResponse => ({ status: 200, data });
  const b = (req.body ?? {}) as Record<string, unknown>;
  if (req.method === "GET") {
    switch (req.path) {
      case "/subscription/api/current/":
        return ok(s);
      case "/subscription/api/subscription/":
        return ok({
          plan: s.status === "trialing" ? "trial" : s.tier,
          is_active: active(s),
          table_limit: PLANS[s.tier].limits.tables ?? Number.MAX_SAFE_INTEGER,
          menu_item_limit: PLANS[s.tier].limits.menu_items ?? Number.MAX_SAFE_INTEGER,
        });
      case "/subscription/api/usage/":
        return ok(u);
      case "/subscription/api/invoices/":
        return ok(s.history);
      case "/subscription/api/plans/":
        return ok(
          TIERS.map((t) => ({ id: t, name: PLANS[t].name, price: price(t, "monthly") / 100 })),
        );
    }
  }
  if (req.method !== "POST") return null;
  try {
    let next: Subscription = s;
    switch (req.path) {
      case "/subscription/api/trial/":
        if (s.trialUsed) throw new Error("This restaurant has already used its trial.");
        next = seedSubscription(s.restaurantId);
        break;
      case "/subscription/api/upgrade/":
      case "/subscription/api/renew/": {
        const tier = req.path.includes("/renew/")
          ? active(s)
            ? s.tier
            : (s.scheduled?.tier ?? s.tier)
          : b["plan"];
        const cycle = req.path.includes("/renew/")
          ? active(s)
            ? s.cycle
            : (s.scheduled?.cycle ?? s.cycle)
          : b["cycle"];
        if (!TIERS.includes(tier as Tier) || !["monthly", "annual"].includes(String(cycle)))
          throw new Error("Select a valid plan and billing cycle.");
        if (
          req.path.includes("/upgrade/") &&
          s.status === "active" &&
          active(s) &&
          rank(tier as Tier) < rank(s.tier)
        )
          throw new Error("Downgrades must be scheduled for the paid period end.");
        if (!["success", "failure"].includes(String(b["outcome"])))
          throw new Error("Choose a simulated payment outcome.");
        next = payment(
          s,
          tier as Tier,
          cycle as Cycle,
          b["outcome"] === "success",
          Date.now(),
          req.path.includes("/renew/") ? "Manual renewal (simulated)" : "Plan purchase (simulated)",
        );
        break;
      }
      case "/subscription/api/downgrade/":
        if (
          !TIERS.includes(b["plan"] as Tier) ||
          !["monthly", "annual"].includes(String(b["cycle"]))
        )
          throw new Error("Invalid plan.");
        next = scheduleDowngrade(s, b["plan"] as Tier, b["cycle"] as Cycle);
        break;
      case "/subscription/api/cancel/":
        next = { ...s, autoRenew: false, authorized: false };
        break;
      case "/subscription/api/renewal-settings/":
        next = {
          ...s,
          autoRenew: b["enabled"] === true && b["outcome"] === "success",
          authorized: b["enabled"] === true && b["outcome"] === "success",
        };
        break;
      case "/subscription/api/demo-clock/": {
        const action = b["action"];
        if (action === "expire")
          next = {
            ...s,
            end: Date.now() - 1,
            autoRenew: false,
            authorized: false,
            status: "expired",
          };
        else if (action === "reminder" && s.status === "trialing")
          next = { ...s, end: Date.now() + 2 * 86400000 };
        else if (action === "renewal-due" && s.status === "active")
          next = { ...s, end: Date.now() - 1, renewalFailed: b["outcome"] === "failure" };
        else throw new Error("This scenario does not apply to the current subscription.");
        break;
      }
      default:
        return null;
    }
    saveSubscription(next);
    return ok(loadSubscription());
  } catch (e) {
    return {
      status: 400,
      data: { detail: e instanceof Error ? e.message : "Subscription update failed." },
    };
  }
}
export function checkCreation(resource: Resource, amount = 1): string | null {
  const s = loadSubscription();
  const u = usageSnapshot();
  const c = capacity(s, resource, u[resource]);
  if (!active(s))
    return "Your subscription has expired. Renew to continue; existing data is preserved.";
  if (!c.allowed || (c.remaining !== null && amount > c.remaining))
    return `${resource.replace("_", " ")} capacity reached. Upgrade your plan; existing data is preserved.`;
  return null;
}
