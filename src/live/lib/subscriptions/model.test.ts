import { describe, it, expect } from "vitest";
import {
  DAY,
  TRIAL,
  TIERS,
  PLANS,
  REQUIRED,
  FEATURES,
  USAGE_LABELS,
  seedSubscription,
  price,
  savings,
  periodEnd,
  active,
  hasFeature,
  capacity,
  payment,
  scheduleDowngrade,
  reconcile,
  type Tier,
  type Resource,
} from "./model";
const now = Date.UTC(2026, 11, 6, 5, 20);
describe("OrbitDine subscription policies", () => {
  it.each([
    ["starter", 99900, 999000],
    ["growth", 249900, 2499000],
    ["pro", 499900, 4999000],
  ] as const)("%s charges exact monthly/annual paise", (tier, monthly, annual) => {
    expect(price(tier, "monthly")).toBe(monthly);
    expect(price(tier, "annual")).toBe(annual);
    expect(savings(tier)).toBe(monthly * 2);
  });
  it("annual billing supplies twelve calendar months for ten months price", () => {
    const s = payment(seedSubscription(1, now), "growth", "annual", true, now);
    expect(s.end).toBe(Date.UTC(2027, 11, 6, 5, 20));
    expect(s.history[0]?.amount).toBe(2499000);
  });
  it("calendar renewal clamps month end and leap day", () => {
    expect(periodEnd(Date.UTC(2026, 0, 31), "monthly")).toBe(Date.UTC(2026, 1, 28));
    expect(periodEnd(Date.UTC(2024, 1, 29), "annual")).toBe(Date.UTC(2025, 1, 28));
  });
  it("registration supplies one fourteen day Pro trial with no payment", () => {
    const s = seedSubscription(1, now);
    expect(s.trialUsed).toBe(true);
    expect(s.end - s.start).toBe(14 * DAY);
    expect(s.status).toBe("trialing");
    expect(s.history[0]?.amount).toBe(0);
    expect(hasFeature(s, "catering", now)).toBe(true);
    expect(Math.ceil((s.end - (now + 3 * DAY)) / DAY)).toBe(11);
  });
  it("trial expiry locks access at the boundary", () => {
    const s = seedSubscription(1, now);
    expect(active(s, s.end - 1)).toBe(true);
    expect(active(s, s.end)).toBe(false);
    expect(reconcile(s, s.end).status).toBe("expired");
    expect(hasFeature(s, "menu", s.end)).toBe(false);
  });
  it("trial settings are configurable", () => {
    const old = { ...TRIAL };
    try {
      TRIAL.days = 7;
      TRIAL.tier = "starter";
      const s = seedSubscription(1, now);
      expect(s.end - now).toBe(7 * DAY);
      expect(hasFeature(s, "catering", now)).toBe(false);
    } finally {
      Object.assign(TRIAL, old);
    }
  });
  const access = {
    starter: ["qr", "tables", "dinein", "menu", "orders"],
    growth: [
      "qr",
      "tables",
      "dinein",
      "menu",
      "orders",
      "delivery",
      "pickup",
      "kitchen",
      "inventory",
      "recipes",
    ],
    pro: Object.keys(FEATURES),
  };
  it.each(TIERS)("%s has exactly its listed entitlements", (tier) => {
    const s = payment(seedSubscription(1, now), tier, "monthly", true, now);
    for (const f of Object.keys(FEATURES) as (keyof typeof FEATURES)[])
      expect(hasFeature(s, f, now)).toBe(access[tier].includes(f));
  });
  it("catering requires Pro", () => {
    expect(REQUIRED.catering).toBe("pro");
    for (const tier of ["starter", "growth"] as Tier[])
      expect(
        hasFeature(payment(seedSubscription(1, now), tier, "monthly", true, now), "catering", now),
      ).toBe(false);
  });
  it("failed upgrade never changes access dates or tier", () => {
    const s = payment(seedSubscription(1, now), "starter", "monthly", true, now);
    const next = payment(s, "pro", "annual", false, now + DAY);
    expect(next.tier).toBe("starter");
    expect(next.end).toBe(s.end);
    expect(next.history[0]?.status).toBe("failed");
  });
  it("successful upgrade updates entitlements and history only after payment", () => {
    const s = payment(seedSubscription(1, now), "starter", "monthly", true, now);
    const next = payment(s, "pro", "monthly", true, now + DAY);
    expect(hasFeature(next, "catering", now + DAY)).toBe(true);
    expect(next.history.length).toBe(s.history.length + 1);
    expect(next.history[0]?.reference.startsWith("SIM-")).toBe(true);
  });
  it("downgrade waits for the current paid period end", () => {
    const s = payment(seedSubscription(1, now), "pro", "monthly", true, now);
    const next = scheduleDowngrade(s, "starter", "annual", now + DAY);
    expect(next.tier).toBe("pro");
    expect(hasFeature(next, "catering", s.end - 1)).toBe(true);
    expect(reconcile(next, s.end).tier).toBe("starter");
    expect(reconcile(next, s.end).status).toBe("expired");
    expect(next.history[0]?.status).toBe("scheduled");
  });
  it("only active paid higher plans can schedule a downgrade", () => {
    expect(() => scheduleDowngrade(seedSubscription(1, now), "starter", "monthly", now)).toThrow();
    expect(() =>
      scheduleDowngrade(
        payment(seedSubscription(1, now), "starter", "monthly", true, now),
        "pro",
        "monthly",
        now,
      ),
    ).toThrow();
  });
  it("manual renewal extends the existing period and charges once", () => {
    const s = payment(seedSubscription(1, now), "growth", "monthly", true, now);
    const next = payment(s, "growth", "monthly", true, now + DAY, "Manual renewal (simulated)");
    expect(next.end).toBe(periodEnd(s.end, "monthly"));
    expect(next.history.length).toBe(s.history.length + 1);
  });
  it("automatic renewal requires simulated authorization", () => {
    const s = payment(seedSubscription(1, now), "growth", "monthly", true, now);
    expect(reconcile({ ...s, autoRenew: true, authorized: false }, s.end).status).toBe("expired");
    const next = reconcile({ ...s, autoRenew: true, authorized: true }, s.end);
    expect(next.status).toBe("active");
    expect(next.history[0]?.amount).toBe(249900);
    expect(reconcile(next, s.end).history.length).toBe(next.history.length);
  });
  it("automatic renewal uses the scheduled lower plan", () => {
    const s = payment(seedSubscription(1, now), "pro", "monthly", true, now);
    const scheduled = scheduleDowngrade(
      { ...s, autoRenew: true, authorized: true },
      "starter",
      "annual",
      now,
    );
    const next = reconcile(scheduled, s.end);
    expect(next.tier).toBe("starter");
    expect(next.history[0]?.amount).toBe(999000);
    expect(next.end).toBe(periodEnd(s.end, "annual"));
  });
  it("failed automatic renewal does not grant access", () => {
    const s = payment(seedSubscription(1, now), "growth", "monthly", true, now);
    const next = reconcile({ ...s, autoRenew: true, authorized: true, renewalFailed: true }, s.end);
    expect(next.status).toBe("expired");
    expect(next.end).toBe(s.end);
    expect(next.history.length).toBe(s.history.length + 1);
    expect(next.history[0]?.status).toBe("failed");
  });
  it("early manual renewal does not apply a scheduled downgrade before period end", () => {
    const s = payment(seedSubscription(1, now), "pro", "monthly", true, now);
    const scheduled = scheduleDowngrade(s, "starter", "annual", now);
    const next = payment(
      scheduled,
      "pro",
      "monthly",
      true,
      now + DAY,
      "Manual renewal (simulated)",
    );
    expect(next.tier).toBe("pro");
    expect(next.scheduled?.tier).toBe("starter");
    expect(hasFeature(next, "catering", now + DAY)).toBe(true);
  });
  it.each(Object.keys(USAGE_LABELS) as Resource[])(
    "%s respects configurable finite, zero and unlimited capacity",
    (resource) => {
      const s = payment(seedSubscription(1, now), "growth", "monthly", true, now);
      const old = PLANS.growth.limits[resource];
      try {
        PLANS.growth.limits[resource] = 2;
        expect(capacity(s, resource, 1, now).allowed).toBe(true);
        expect(capacity(s, resource, 2, now).allowed).toBe(false);
        expect(capacity(s, resource, 3, now).remaining).toBe(0);
        PLANS.growth.limits[resource] = 0;
        expect(capacity(s, resource, 0, now).allowed).toBe(false);
        PLANS.growth.limits[resource] = null;
        expect(capacity(s, resource, 1e6, now).allowed).toBe(true);
        expect(capacity(s, resource, 1e6, now).remaining).toBeNull();
      } finally {
        PLANS.growth.limits[resource] = old;
      }
    },
  );
});
