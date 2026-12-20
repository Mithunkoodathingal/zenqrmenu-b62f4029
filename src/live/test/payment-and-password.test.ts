import { describe, it, expect, beforeEach } from "vitest";
import { passwordProblem } from "@live/lib/passwordRules";
import { demoCreateOrder, demoGetOrder, demoPayOrder, DEMO_TOKEN } from "@live/lib/demo/demoData";
import { loadDB } from "@live/lib/demo/owner/db";
import { setOrderStatus } from "@live/lib/demo/owner/routes";

beforeEach(() => { localStorage.clear(); localStorage.setItem("zen_customer_session", JSON.stringify({ access: DEMO_TOKEN })); });

describe("diner password rule", () => {
  it("needs 8+ characters with a letter and a number", () => {
    expect(passwordProblem("abc1")).not.toBeNull();
    expect(passwordProblem("abcdefgh")).not.toBeNull();
    expect(passwordProblem("12345678")).not.toBeNull();
    expect(passwordProblem("tasty2026")).toBeNull();
  });
});

describe("online payment on demo orders", () => {
  it("an online demo delivery starts unpaid and is paid only after paying", () => {
    const db = loadDB();
    const o = demoCreateOrder({ restaurant: 99100, table: null, order_type: "delivery", payment_method: "online", items: [{ food_item_id: db.items[0].id, quantity: 1 }] } as never) as { id: number };
    expect((demoGetOrder(o.id) as { payment_status: string }).payment_status).toBe("pending");
    expect(demoPayOrder(o.id)).toBe(true);
    expect((demoGetOrder(o.id) as { payment_status: string }).payment_status).toBe("paid");
  });

  it("a cash order cannot be marked paid online", () => {
    const db = loadDB();
    const o = demoCreateOrder({ restaurant: 99100, table: null, order_type: "pickup", items: [{ food_item_id: db.items[0].id, quantity: 1 }] }) as { id: number };
    expect(demoPayOrder(o.id)).toBe(false);
  });
});

describe("handover code", () => {
  it("the restaurant cannot mark a delivery delivered before the code is confirmed", () => {
    const db0 = loadDB();
    const o = demoCreateOrder({ restaurant: 99100, table: null, order_type: "delivery", items: [{ food_item_id: db0.items[0].id, quantity: 1 }] }) as { id: number };
    const db = loadDB();
    const order = db.orders.find((x) => x.id === o.id)!;
    const res = setOrderStatus(db, order, "delivered");
    expect(res?.status).toBe(409);
    expect(order.handover_confirmed_at).toBeFalsy();
  });
});
