import { describe, expect, it } from "vitest";
import * as L from "@live/lib/demo/logistics/engine";
import { seedState, OWNER_RID } from "@live/lib/demo/logistics/store";

const fresh = () => seedState();
const order = (s: L.LState, rid: number, km: number, food: number, pay: "online" | "cash", id: number) => {
  const q = L.createQuote(s, { restaurant_id: rid, distance_km: km, food_total: L.rupees(food) });
  return L.attachOrder(s, { quote_id: q.id, order_id: id, order_number: `T-${id}`, customer_name: "Test", payment_method: pay, food_total: L.rupees(food) });
};
const w = (s: L.LState, rid: number) => L.wallet(s, rid);

describe("delivery pricing", () => {
  it("customer delivery charge = Porter fare + OrbitDine fee (₹100 fare, 15% → ₹115)", () => {
    const rule: L.PricingRule = { mode: "percent", percent: 15, fixed: 0, min_fee: 0, free_delivery_min_food: 0, promo_label: "" };
    expect(L.serviceFee(rule, L.rupees(100))).toBe(L.rupees(15));
  });
  it("supports fixed, hybrid and minimum fees", () => {
    const base: L.PricingRule = { mode: "fixed", percent: 10, fixed: L.rupees(12), min_fee: L.rupees(10), free_delivery_min_food: 0, promo_label: "" };
    expect(L.serviceFee(base, L.rupees(100))).toBe(L.rupees(12));
    expect(L.serviceFee({ ...base, mode: "hybrid" }, L.rupees(100))).toBe(L.rupees(22));
    expect(L.serviceFee({ ...base, mode: "percent" }, L.rupees(40))).toBe(L.rupees(10));
  });
  it("restaurant override beats city beats global", () => {
    const s = fresh();
    s.pricing.city["Kozhikode"] = { percent: 20 }; s.pricing.restaurant[String(OWNER_RID)] = { percent: 5 };
    expect(L.resolveRule(s.pricing, "Kozhikode", OWNER_RID).percent).toBe(5);
    expect(L.resolveRule(s.pricing, "Kozhikode", 99001).percent).toBe(20);
  });
  it("labels the quote Estimated when the live quote is unavailable", () => {
    const s = fresh(); s.scenarios.quote_unavailable = true;
    expect(L.createQuote(s, { restaurant_id: OWNER_RID, distance_km: 4, food_total: L.rupees(400) }).kind).toBe("estimated");
  });
  it("free delivery promotion charges the customer nothing", () => {
    const s = fresh(); s.pricing.global.free_delivery_min_food = L.rupees(500);
    expect(L.createQuote(s, { restaurant_id: OWNER_RID, distance_km: 4, food_total: L.rupees(600) }).customer_charge).toBe(0);
  });
});

describe("wallet funding", () => {
  it("never books twice when READY is pressed again", () => {
    const s = fresh(); const j = order(s, OWNER_RID, 4, 500, "online", 1);
    const before = w(s, OWNER_RID).available;
    L.markReady(s, j.order_id); L.markReady(s, j.order_id);
    expect(w(s, OWNER_RID).available).toBe(before - j.porter_quote);
    expect(s.tx.filter((t) => t.key === `advance:${j.order_id}`)).toHaveLength(1);
  });
  it("blocks automated booking with insufficient funds and no credit", () => {
    const s = fresh(); const j = order(s, OWNER_RID, 4, 500, "online", 1);
    w(s, OWNER_RID).available = 0; w(s, OWNER_RID).credit_limit = 0; w(s, OWNER_RID).credit_status = "none";
    expect(L.markReady(s, j.order_id).stage).toBe("funding_failed");
    expect(w(s, OWNER_RID).reserved).toBe(0);
  });
  it("uses approved credit for a shortfall but never beyond the limit", () => {
    const s = fresh(); const j = order(s, OWNER_RID, 4, 500, "online", 1);
    const ww = w(s, OWNER_RID); ww.available = L.rupees(10); ww.credit_limit = L.rupees(1000); ww.credit_used = 0;
    L.markReady(s, j.order_id);
    expect(ww.credit_used).toBe(j.porter_quote - L.rupees(10));
    const j2 = order(s, OWNER_RID, 4, 500, "online", 2);
    ww.credit_limit = ww.credit_used; // nothing left
    expect(L.markReady(s, j2.order_id).stage).toBe("funding_failed");
    expect(ww.credit_used).toBeLessThanOrEqual(ww.credit_limit);
  });
  it("releases the reservation when Porter rejects the booking", () => {
    const s = fresh(); const j = order(s, OWNER_RID, 4, 500, "online", 1);
    const before = w(s, OWNER_RID).available; s.scenarios.booking_rejected = true;
    expect(L.markReady(s, j.order_id).stage).toBe("booking_failed");
    expect(w(s, OWNER_RID).available).toBe(before); expect(w(s, OWNER_RID).reserved).toBe(0);
  });
});

describe("settlement and reconciliation", () => {
  const deliver = (s: L.LState, id: number) => { L.markReady(s, id); for (let i = 0; i < 4; i++) L.advanceDelivery(s, id); };
  it("reimburses the advance only after settlement completes, not when the transfer is created", () => {
    const s = fresh(); const j = order(s, OWNER_RID, 4, 500, "online", 1); deliver(s, j.order_id);
    L.createTransfer(s, j.order_id);
    expect(j.fin.reimbursement).toBe("reimbursement_pending");
    L.settleTransfer(s, j.order_id);
    expect(j.fin.reimbursement).toBe("reconciled"); expect(j.fin.revenue).toBe(j.fee);
  });
  it("never charges the customer more when the final fare differs", () => {
    const s = fresh(); const j = order(s, OWNER_RID, 4, 500, "online", 1); const approved = j.customer_charge;
    s.scenarios.fare_differs = true; deliver(s, j.order_id);
    expect(j.customer_charge).toBe(approved); expect(j.fin.variance).toBeGreaterThan(0);
  });
  it("COD: no reimbursement until the cash delivery amount is settled", () => {
    const s = fresh(); const j = order(s, OWNER_RID, 4, 500, "cash", 1); deliver(s, j.order_id);
    expect(j.fin.reimbursement).toBe("reimbursement_pending");
    L.recordCodSettlement(s, j.order_id, j.customer_charge - 100);
    expect(j.fin.reimbursement).toBe("reimbursement_pending");
    L.recordCodSettlement(s, j.order_id, 100);
    expect(j.fin.reimbursement).toBe("reconciled");
  });
  it("customer cancellation refunds the customer and returns the advance", () => {
    const s = fresh(); const j = order(s, OWNER_RID, 4, 500, "online", 1);
    const before = w(s, OWNER_RID).available; const owed = w(s, OWNER_RID).outstanding; L.markReady(s, j.order_id);
    L.cancelDelivery(s, j.order_id, "customer");
    expect(j.fin.payment).toBe("refunded"); expect(w(s, OWNER_RID).available).toBe(before); expect(w(s, OWNER_RID).outstanding).toBe(owed);
  });
  it("seeded balances never go negative", () => {
    const s = fresh();
    s.wallets.forEach((x) => { expect(x.available).toBeGreaterThanOrEqual(0); expect(x.reserved).toBeGreaterThanOrEqual(0); expect(x.credit_used).toBeLessThanOrEqual(x.credit_limit); });
  });
});
