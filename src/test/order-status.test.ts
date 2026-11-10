import { describe, it, expect, beforeEach } from "vitest";
import { toStage, stageIndex, isActiveOrder, kindOf } from "@/lib/orderStatus";
import { demoDinerBlockedAt, demoCreateOrder, demoGetOrder, demoConfirmHandover, DEMO_TOKEN } from "@/lib/demo/demoData";
import { cateringEstimate } from "@/lib/api/catering";

describe("shared order status", () => {
  it("a completed order is never shown as Order Received", () => {
    expect(stageIndex(toStage("completed"), "delivery")).toBe(5);
    expect(stageIndex(toStage("completed"), "dinein")).toBe(4);
  });
  it("kitchen 'preparing' shows Preparing on the table menu", () => {
    expect(stageIndex(toStage("preparing"), "dinein")).toBe(2);
    expect(toStage(undefined, "preparing")).toBe("preparing");
  });
  it("status wins over kitchen_status", () => {
    expect(toStage("ready", "preparing")).toBe("ready");
  });
  it("dine_in from the server counts as dine-in", () => {
    expect(kindOf("dine_in")).toBe("dinein");
  });
});

describe("account active orders", () => {
  it("delivery stays active at out_for_delivery until the code is confirmed", () => {
    expect(isActiveOrder({ status: "out_for_delivery", order_type: "delivery", handover_confirmed: false })).toBe(true);
    expect(isActiveOrder({ status: "delivered", order_type: "delivery", handover_confirmed: false })).toBe(true);
    expect(isActiveOrder({ status: "delivered", order_type: "delivery", handover_confirmed: true })).toBe(false);
  });
  it("cancelled orders drop off", () => {
    expect(isActiveOrder({ status: "cancelled", order_type: "pickup", handover_confirmed: false })).toBe(false);
  });
});

describe("demo diner ordering", () => {
  beforeEach(() => { localStorage.clear(); localStorage.setItem("zen_customer_session", JSON.stringify({ access: DEMO_TOKEN })); });
  it("demo diner is blocked at a real restaurant but not at demo restaurants", () => {
    expect(demoDinerBlockedAt(1)).toBe(true);
    expect(demoDinerBlockedAt(99001)).toBe(false);
  });
  it("demo delivery finishes only after the right handover code", () => {
    const o = demoCreateOrder({ restaurant: 99001, order_type: "delivery", items: [] }) as { id: number; handover_code: string };
    expect(demoConfirmHandover(o.id, "0000").ok).toBe(o.handover_code === "0000");
    expect(demoConfirmHandover(o.id, o.handover_code).ok).toBe(true);
    expect(demoGetOrder(o.id)?.status).toBe("delivered");
  });
});

describe("catering estimate", () => {
  it("per-guest packages use the minimum guest count", () => {
    const p = [{ id: 1, restaurant: 1, name: "Buffet", description: "", pricing: "per_guest" as const, price: 450, min_guests: 50, items: [] }];
    expect(cateringEstimate(p, { 1: 1 }, 20)).toBe(22500);
  });
});
