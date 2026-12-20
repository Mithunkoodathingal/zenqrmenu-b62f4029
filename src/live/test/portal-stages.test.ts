import { beforeEach, describe, expect, it } from "vitest";
import { DEMO_OWNER_TOKEN, loadDB, saveDB } from "@live/lib/demo/owner/db";
import { demoCreateOrder, demoConfirmHandover, demoGetCateringEnquiry, demoCreateCateringEnquiry, demoCateringPackages } from "@live/lib/demo/demoData";
import { setOrderStatus } from "@live/lib/demo/owner/routes";
import { getDemoDispatch, selectDemoProvider, startDemoTrip } from "@live/lib/demo/owner/dispatch";
import { updateDemoEnquiry, saveDemoCateringPackage, deleteDemoCateringPackage } from "@live/lib/demo/cateringStore";
import { portalTabsForRole } from "@live/lib/portalNavigation";
import { serviceMenuPath } from "@live/lib/serviceQr";
import { portalOperations } from "@live/lib/api/portalOperations";
import { NotAvailableYet } from "@live/lib/api/planned";
import { demoDeliveryQuote, demoGetOrder, demoStore } from "@live/lib/demo/demoData";

beforeEach(() => { localStorage.clear(); localStorage.setItem("zen_customer_session", JSON.stringify({ access: "demo-customer-token" })); });
function delivery() {
  const db = loadDB();
  const created = demoCreateOrder({ restaurant: 99100, order_type: "delivery", items: [{ food_item_id: db.items[0].id, quantity: 1 }] }) as { id: number };
  const current = loadDB(); const order = current.orders.find(o => o.id === created.id);
  if (!order) throw new Error("Missing order");
  return { db: current, order };
}
describe("Porter frontend demonstration", () => {
  it("books only when food is ready, not during preparation", () => {
    const { db, order } = delivery(); selectDemoProvider(order, "porter", "success");
    expect(getDemoDispatch(order.id)?.state).toBe("waiting");
    setOrderStatus(db, order, "confirmed"); setOrderStatus(db, order, "preparing");
    expect(getDemoDispatch(order.id)?.state).toBe("waiting");
    setOrderStatus(db, order, "ready");
    expect(getDemoDispatch(order.id)?.state).toBe("booked");
  });
  it("repeated Ready does not duplicate a booking", () => {
    const { db, order } = delivery(); selectDemoProvider(order, "porter", "success");
    setOrderStatus(db, order, "ready"); const id = getDemoDispatch(order.id)?.booking_id;
    setOrderStatus(db, order, "ready");
    expect(getDemoDispatch(order.id)?.booking_id).toBe(id);
    expect(getDemoDispatch(order.id)?.events.filter(e => e.state === "booked")).toHaveLength(1);
  });
  it.each(["failure", "timeout"] as const)("%s requires manual assignment", scenario => {
    const { db, order } = delivery(); selectDemoProvider(order, "porter", scenario); setOrderStatus(db, order, "ready");
    expect(getDemoDispatch(order.id)?.state).toBe("manual_required"); expect(getDemoDispatch(order.id)?.booking_id).toBeUndefined();
  });
  it("the provider charge is customer-paid preview only and does not alter food totals", () => {
    const { order } = delivery(); const total = order.total_price;
    selectDemoProvider(order, "porter", "success");
    expect(getDemoDispatch(order.id)?.quote).toBe(65); expect(order.total_price).toBe(total);
  });
  it("departure advances delivery independently from kitchen preparation", () => {
    const { db, order } = delivery(); selectDemoProvider(order, "porter", "success"); setOrderStatus(db, order, "ready"); startDemoTrip(order);
    expect(order.status).toBe("ready"); expect(getDemoDispatch(order.id)?.state).toBe("out_for_delivery");
  });
  it("real accounts cannot invoke the demo provider", async () => {
    await expect(portalOperations.selectProvider(1, "porter", "success")).rejects.toBeInstanceOf(NotAvailableYet);
  });
});
describe("restaurant handover", () => {
  it("rejects a code before Ready and deducts reserved stock once after handover", () => {
    const { db, order } = delivery(); const code = order.handover_code || "";
    saveDB(db); expect(demoConfirmHandover(order.id, code).ok).toBe(false);
    setOrderStatus(db, order, "confirmed"); setOrderStatus(db, order, "ready"); saveDB(db);
    expect(demoConfirmHandover(order.id, code).ok).toBe(true);
    const first = loadDB(); expect(first.reservations.find(r => r.order_id === order.id)?.state).toBe("deducted");
    const deductions = first.ledger.filter(l => l.order_id === order.id && l.kind === "deduct").length;
    expect(deductions).toBeGreaterThan(0);
    expect(demoConfirmHandover(order.id, code).ok).toBe(true);
    expect(loadDB().ledger.filter(l => l.order_id === order.id && l.kind === "deduct")).toHaveLength(deductions);
  });
});
describe("demo delivery details", () => {
  it("a diner gets a restaurant-scoped quote without an owner session", () => {
    const q = demoDeliveryQuote(99100, 11.261, 75.7905);
    expect(q.inside_area).toBe(true); expect(q.delivery_charge).toBe(0); expect(q.minimum_order_amount).toBe(150);
  });
  it("the delivery address and map coordinates survive order creation", () => {
    const db = loadDB(); const a = demoStore.get().addresses[0];
    const o = demoCreateOrder({ restaurant: 99100, order_type: "delivery", address_id: a.id, items: [{ food_item_id: db.items[0].id, quantity: 1 }] } as never) as { id: number };
    const result = demoGetOrder(o.id) as { customer_address: string; delivery_latitude: number; delivery_longitude: number };
    expect(result.customer_address).toContain("Green Villa"); expect(result.delivery_latitude).toBe(11.261); expect(result.delivery_longitude).toBe(75.7905);
  });
  it("a far-away address is outside the service area", () => {
    expect(demoDeliveryQuote(99100, 12.9716, 77.5946).inside_area).toBe(false);
  });
});
describe("owner catering shares diner state", () => {
  it("owner quote reads back on the diner enquiry page and does not create a food order", () => {
    const pk = demoCateringPackages(99100)[0]; const count = loadDB().orders.length;
    const e = demoCreateCateringEnquiry({ restaurant: 99100, guest_count: 25, packages: [{ package_id: pk.id, quantity: 1 }] }) as { id: number };
    updateDemoEnquiry(99100, e.id, { status: "quoted", quoted_total: 11000 });
    const result = demoGetCateringEnquiry(e.id) as { status: string; quoted_total: number };
    expect(result.status).toBe("quoted"); expect(result.quoted_total).toBe(11000); expect(loadDB().orders).toHaveLength(count);
  });
  it("package edit and deletion affect public packages", () => {
    const p = demoCateringPackages(99100)[0]; saveDemoCateringPackage(99100, { ...p, price: 500 });
    expect(demoCateringPackages(99100).find(x => x.id === p.id)?.price).toBe(500);
    deleteDemoCateringPackage(99100, p.id); expect(demoCateringPackages(99100)).toEqual([]);
  });
  it("a completed enquiry cannot be reopened", () => {
    const p = demoCateringPackages(99100)[0]; const e = demoCreateCateringEnquiry({ restaurant: 99100, guest_count: 25, packages: [{ package_id: p.id, quantity: 1 }] }) as { id: number };
    updateDemoEnquiry(99100, e.id, { status: "quoted", quoted_total: 10000 }); updateDemoEnquiry(99100, e.id, { status: "confirmed" }); updateDemoEnquiry(99100, e.id, { status: "preparing" }); updateDemoEnquiry(99100, e.id, { status: "completed" });
    expect(() => updateDemoEnquiry(99100, e.id, { status: "confirmed" })).toThrow();
  });
});
describe("staff presentation and QR destinations", () => {
  it("chef sees only kitchen and delivery manager sees dispatch and partners", () => {
    expect(portalTabsForRole("chef")).toEqual(["kitchen"]); expect(portalTabsForRole("delivery_manager")).toEqual(["dispatch", "partners", "wallet"]);
  });
  it("inventory manager has inventory and recipes, unknown role no tabs", () => {
    expect(portalTabsForRole("inventory_manager")).toEqual(["inventory", "recipes"]); expect(portalTabsForRole("unknown")).toEqual([]);
  });
  it("pickup and delivery QR carry explicit menu context and distinct service", () => {
    const pickup = new URL(serviceMenuPath(99100, "pickup", 990101), "https://example.com"); const delivery = new URL(serviceMenuPath(99100, "delivery", 990101), "https://example.com");
    expect(pickup.searchParams.get("restaurant")).toBe("99100"); expect(pickup.searchParams.get("table")).toBe("990101"); expect(pickup.searchParams.get("service")).toBe("pickup"); expect(delivery.searchParams.get("service")).toBe("delivery");
  });
});