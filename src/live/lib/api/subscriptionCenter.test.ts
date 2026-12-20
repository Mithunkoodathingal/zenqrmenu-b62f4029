import { describe, expect, it } from "vitest";
import { normalizeCurrentPlan, normalizeUsage } from "./subscriptionCenter";

describe("subscription center Django response adapters", () => {
  it("normalizes the current Free plan response without inventing an expiry", () => {
    const result = normalizeCurrentPlan({
      plan: "Free",
      plan_id: 1,
      status: "active",
      started_at: "2026-12-16T09:09:45.919178Z",
      renews_at: null,
      days_remaining: null,
    });
    expect(result.planLabel).toBe("Free");
    expect(result.tier).toBe("starter");
    expect(result.status).toBe("active");
    expect(result.end).toBe(0);
    expect(result.history).toEqual([]);
  });

  it("normalizes usage counters and preserves null/unlimited limits", () => {
    const result = normalizeUsage({
      qr_codes: { used: 2, limit: 3 },
      tables: { used: 0, limit: 1 },
      storage: { used_mb: 0.08, limit_mb: 200 },
      menu_items: { used: 0, limit: null },
    });
    expect(result.tables).toEqual({ used: 0, limit: 1 });
    expect(result.storage).toEqual({ used: 0.08, limit: 200 });
    expect(result.menu_items).toEqual({ used: 0, limit: null });
  });

  it("keeps the demo subscription model compatible", () => {
    const result = normalizeCurrentPlan({
      version: 1,
      restaurantId: 12,
      tier: "pro",
      cycle: "annual",
      status: "trialing",
      start: 1_800_000_000_000,
      end: 1_801_209_600_000,
      trialUsed: true,
      autoRenew: false,
      authorized: false,
      renewalFailed: false,
      scheduled: null,
      history: [],
    });
    expect(result.tier).toBe("pro");
    expect(result.planLabel).toBe("Pro");
    expect(result.cycle).toBe("annual");
  });
});
