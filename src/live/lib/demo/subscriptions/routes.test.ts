import { beforeEach, describe, expect, it } from "vitest";
import { handleSubscription, checkCreation } from "./routes";
import { loadSubscription, saveSubscription } from "./store";
import { loadDB, DEMO_OWNER_RESTAURANT_ID } from "../owner/db";
import { seedSubscription, payment, PLANS } from "@live/lib/subscriptions/model";
import { demoCreateCateringEnquiry } from "../demoData";
import { handleOwnerDemo } from "../owner/routes";
const req = (path: string, body: unknown = {}) => ({
  method: "POST",
  path: `/subscription/api/${path}/`,
  body,
  query: new URLSearchParams(),
  auth: null,
});
beforeEach(() => localStorage.clear());
describe("offline subscription service", () => {
  it("persists the initial trial and rejects another trial for the same restaurant", () => {
    const s = loadSubscription();
    expect(loadSubscription().start).toBe(s.start);
    expect(handleSubscription(req("trial"))?.status).toBe(400);
    expect(seedSubscription(DEMO_OWNER_RESTAURANT_ID + 1).restaurantId).not.toBe(s.restaurantId);
  });
  it("records successful and failed payments without changing restaurant records", () => {
    const before = JSON.stringify(loadDB());
    handleSubscription(req("upgrade", { plan: "growth", cycle: "annual", outcome: "success" }));
    expect(loadSubscription().tier).toBe("growth");
    handleSubscription(req("upgrade", { plan: "pro", cycle: "monthly", outcome: "failure" }));
    expect(loadSubscription().tier).toBe("growth");
    expect(loadSubscription().history[0]?.status).toBe("failed");
    expect(JSON.stringify(loadDB())).toBe(before);
  });
  it("expiry preserves all restaurant data and history", () => {
    const before = JSON.stringify(loadDB());
    const history = loadSubscription().history;
    handleSubscription(req("demo-clock", { action: "expire" }));
    expect(loadSubscription().status).toBe("expired");
    expect(JSON.stringify(loadDB())).toBe(before);
    expect(loadSubscription().history).toEqual(history);
    expect(checkCreation("tables")).toContain("expired");
  });
  it("rejects an invalid plan without altering the subscription", () => {
    const s = loadSubscription();
    expect(
      handleSubscription(req("upgrade", { plan: "free", cycle: "annual", outcome: "success" }))
        ?.status,
    ).toBe(400);
    expect(loadSubscription()).toEqual(s);
  });
  it("failed authorization leaves auto renewal off", () => {
    handleSubscription(req("renewal-settings", { enabled: true, outcome: "failure" }));
    expect(loadSubscription().autoRenew).toBe(false);
    expect(loadSubscription().authorized).toBe(false);
  });
  it("blocks creation at table capacity, while keeping existing tables readable", async () => {
    saveSubscription(payment(loadSubscription(), "starter", "monthly", true));
    const original = PLANS.starter.limits.tables;
    try {
      PLANS.starter.limits.tables = loadDB().tables.length;
      const result = await handleOwnerDemo({
        method: "POST",
        path: "/menu/api/tables/",
        body: { table_number: "99" },
        query: new URLSearchParams(),
        auth: null,
      });
      expect(result?.status).toBe(403);
      const list = await handleOwnerDemo({
        method: "GET",
        path: "/menu/api/tables/",
        body: {},
        query: new URLSearchParams(),
        auth: null,
      });
      expect(list?.status).toBe(200);
      expect(loadDB().tables.some((t) => t.table_number === "99")).toBe(false);
    } finally {
      PLANS.starter.limits.tables = original;
    }
  });
  it("rejects an immediate paid downgrade through the purchase endpoint", () => {
    saveSubscription(payment(loadSubscription(), "pro", "monthly", true));
    expect(
      handleSubscription(req("upgrade", { plan: "starter", cycle: "monthly", outcome: "success" }))
        ?.status,
    ).toBe(400);
    expect(loadSubscription().tier).toBe("pro");
  });
  it("blocks storage uploads beyond capacity without changing menu records", async () => {
    saveSubscription(payment(loadSubscription(), "starter", "monthly", true));
    const old = PLANS.starter.limits.storage;
    try {
      PLANS.starter.limits.storage = 0;
      const db = loadDB();
      const first = db.items[0];
      if (!first) throw new Error("Expected seeded menu");
      const response = await handleOwnerDemo({
        method: "PATCH",
        path: `/menu/api/items/${first.id}/`,
        body: { image: "data:image/png;base64,AAAA" },
        query: new URLSearchParams(),
        auth: null,
      });
      expect(response?.status).toBe(403);
      expect(loadDB().items[0]?.image).toBe(first.image);
    } finally {
      PLANS.starter.limits.storage = old;
    }
  });
  it("blocks catering on Growth and at the Pro enquiry capacity", () => {
    const input = { restaurant: DEMO_OWNER_RESTAURANT_ID, packages: [], guest_count: 20 };
    saveSubscription(payment(loadSubscription(), "growth", "monthly", true));
    expect(() => demoCreateCateringEnquiry(input)).toThrow("Pro");
    saveSubscription(payment(loadSubscription(), "pro", "monthly", true));
    const old = PLANS.pro.limits.catering;
    try {
      PLANS.pro.limits.catering = 0;
      expect(() => demoCreateCateringEnquiry(input)).toThrow("capacity");
      expect(localStorage.getItem("zen_demo_catering")).toBeNull();
    } finally {
      PLANS.pro.limits.catering = old;
    }
  });
});
