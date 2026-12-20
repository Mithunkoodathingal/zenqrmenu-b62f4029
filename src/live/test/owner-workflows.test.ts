import { describe, it, expect, beforeEach } from "vitest";
import { discountPercent, priceFromPercent, normalizePricing, lineUnitPrice } from "@live/lib/pricing";
import { handleOwnerDemo } from "@live/lib/demo/owner/routes";
import { loadDB, DEMO_OWNER_RESTAURANT_ID } from "@live/lib/demo/owner/db";

// Exercises the demo owner server through the same HTTP shapes the screens use.
type Res = { status: number; data: any };
const call = async (method: string, url: string, body?: unknown, auth: string | null = "Bearer demo-owner-token"): Promise<Res> => {
  const u = new URL(url, "https://api.test");
  const path = u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/`;
  const r = await handleOwnerDemo({ method, path, query: u.searchParams, body, auth });
  if (!r) throw new Error(`No demo route for ${method} ${path}`);
  return r as Res;
};
const diner = (email: string) => `Bearer demo-customer-token:${email}`;

beforeEach(() => localStorage.clear());

describe("menu pricing", () => {
  it("25% off an original ₹200 is a ₹150 selling price", () => {
    expect(priceFromPercent(200, 25)).toBe(150);
    expect(discountPercent(200, 150)).toBe(25);
  });
  it("drops an original price that isn't higher than the selling price", () => {
    expect(normalizePricing({ price: 150, original_price: 150 })).toEqual({ price: 150, original_price: null, discount_percent: 0 });
  });
  it("the cart charges the selling price plus add-ons, never the original price", () => {
    expect(lineUnitPrice({ price: 150, original_price: 200 }, [{ price: 30 }])).toBe(180);
  });
});

/** Seeded ingredient + main branch + a menu item that has a recipe using it. */
function fixture() {
  const db = loadDB();
  const recipe = db.recipes[0];
  const line = recipe.lines[0];
  const main = db.branches.find((b) => b.is_main)!;
  const table = db.tables.find((t) => t.branch_id === main.id)!;
  return { db, recipe, line, main, table };
}
const stockOf = async (ingredientId: number, branchId: number) => {
  const rows = (await call("GET", `/menu/api/inventory/ingredients/?branch=${branchId}`)).data as any[];
  return rows.find((r) => r.id === ingredientId);
};

describe("inventory adjust, purchase and history", () => {
  it("a purchase adds stock and is listed in purchases and history", async () => {
    const { line, main } = fixture();
    const before = await stockOf(line.inventory_item, main.id);
    const p = await call("POST", `/menu/api/inventory/ingredients/${line.inventory_item}/purchase/?branch=${main.id}`, { quantity: 5, unit_cost: 40, supplier: "Local Mart" });
    expect(p.status).toBe(201);
    expect(p.data.total_cost).toBe(200);
    expect((await stockOf(line.inventory_item, main.id)).stock).toBeCloseTo(Number(before.stock) + 5);
    const hist = (await call("GET", `/menu/api/inventory/history/?ingredient_id=${line.inventory_item}&kind=purchase`)).data;
    expect(hist[0].delta).toBe(5);
  });
  it("can't remove more stock than is on hand", async () => {
    const { line, main } = fixture();
    const cur = await stockOf(line.inventory_item, main.id);
    const r = await call("POST", `/menu/api/inventory/ingredients/${line.inventory_item}/adjust/?branch=${main.id}`, { delta: -(Number(cur.stock) + 1), reason: "waste" });
    expect(r.status).toBe(400);
  });
});

describe("branches", () => {
  it("a new branch starts with zero stock and does not change the main branch's stock", async () => {
    const { line, main } = fixture();
    const mainBefore = (await stockOf(line.inventory_item, main.id)).stock;
    const b = await call("POST", "/api/branches/", { name: "Calicut Beach Kiosk", city: "Kozhikode" });
    expect(b.status).toBe(201);
    expect((await stockOf(line.inventory_item, b.data.id)).stock).toBe(0);
    await call("POST", `/menu/api/inventory/ingredients/${line.inventory_item}/purchase/?branch=${b.data.id}`, { quantity: 3, unit_cost: 10 });
    expect((await stockOf(line.inventory_item, main.id)).stock).toBe(mainBefore);
  });
  it("rejects a duplicate branch name", async () => {
    const { main } = fixture();
    expect((await call("POST", "/api/branches/", { name: main.name })).status).toBe(400);
  });
});

describe("stock reserve, deduct and release by order status", () => {
  const order = async () => {
    const { recipe, table } = fixture();
    const r = await call("POST", "/menu/api/orders/", { table: table.id, customer_name: "T", items: [{ food_item_id: recipe.food_item, quantity: 1 }] }, null);
    expect(r.status).toBe(201);
    return r.data.id as number;
  };
  it("confirmed holds stock, completed uses it", async () => {
    const { line, main } = fixture();
    const before = await stockOf(line.inventory_item, main.id);
    const id = await order();
    await call("PATCH", `/menu/api/orders/${id}/`, { status: "confirmed" });
    const held = await stockOf(line.inventory_item, main.id);
    expect(held.stock).toBe(before.stock);
    expect(held.reserved).toBeCloseTo(Number(before.reserved) + line.quantity);
    await call("PATCH", `/menu/api/orders/${id}/`, { status: "completed" });
    const used = await stockOf(line.inventory_item, main.id);
    expect(used.stock).toBeCloseTo(Number(before.stock) - line.quantity);
    expect(used.reserved).toBeCloseTo(Number(before.reserved));
  });
  it("cancelled releases held stock without using it", async () => {
    const { line, main } = fixture();
    const before = await stockOf(line.inventory_item, main.id);
    const id = await order();
    await call("PATCH", `/menu/api/orders/${id}/`, { status: "confirmed" });
    await call("PATCH", `/menu/api/orders/${id}/`, { status: "cancelled" });
    const after = await stockOf(line.inventory_item, main.id);
    expect(after.stock).toBe(before.stock);
    expect(after.reserved).toBeCloseTo(Number(before.reserved));
  });
  it("refuses to confirm when the branch doesn't have enough stock", async () => {
    const { line, main } = fixture();
    const id = await order();
    const cur = await stockOf(line.inventory_item, main.id);
    await call("POST", `/menu/api/inventory/ingredients/${line.inventory_item}/adjust/?branch=${main.id}`, { delta: -(Number(cur.stock) - Number(cur.reserved)), reason: "waste" });
    const r = await call("PATCH", `/menu/api/orders/${id}/`, { status: "confirmed" });
    expect(r.status).toBe(409);
  });
});

describe("coupon visibility and login-restricted offers", () => {
  const offers = (auth: string | null) => call("GET", `/api/public/restaurants/${DEMO_OWNER_RESTAURANT_ID}/offers/`, undefined, auth);
  const make = (body: Record<string, unknown>) => call("POST", "/api/coupons/", { discount_type: "percent", value: 10, ...body });

  it("an unticked 'show on menu' coupon is never listed", async () => {
    await make({ code: "SECRET10", show_on_menu: false });
    expect((await offers(null)).data.offers.map((o: any) => o.code)).not.toContain("SECRET10");
    expect((await offers(diner("a@b.com"))).data.offers.map((o: any) => o.code)).not.toContain("SECRET10");
  });
  it("members-only offers are locked for guests and shown to signed-in diners", async () => {
    await make({ code: "MEMBER15", audience: "signed_in" });
    const guest = (await offers(null)).data;
    expect(guest.offers.map((o: any) => o.code)).not.toContain("MEMBER15");
    expect(guest.locked_count).toBeGreaterThan(0);
    expect((await offers(diner("a@b.com"))).data.offers.map((o: any) => o.code)).toContain("MEMBER15");
  });
  it("a personal offer is only visible and usable by the chosen customer", async () => {
    await make({ code: "JUSTYOU", audience: "selected", customer_emails: ["vip@example.com"] });
    expect((await offers(diner("vip@example.com"))).data.offers.map((o: any) => o.code)).toContain("JUSTYOU");
    expect((await offers(diner("other@example.com"))).data.offers.map((o: any) => o.code)).not.toContain("JUSTYOU");
    const v = (auth: string) => call("POST", `/api/restaurants/${DEMO_OWNER_RESTAURANT_ID}/coupons/validate/`, { code: "JUSTYOU", order_amount: 500 }, auth);
    expect((await v(diner("other@example.com"))).status).toBe(400);
    expect((await v(diner("vip@example.com"))).data.discount_amount).toBe(50);
  });
  it("guests can't redeem any coupon", async () => {
    await make({ code: "OPEN10" });
    const r = await call("POST", `/api/restaurants/${DEMO_OWNER_RESTAURANT_ID}/coupons/validate/`, { code: "OPEN10", order_amount: 500 }, null);
    expect(r.status).toBe(400);
  });
});

describe("marketing consent", () => {
  it("campaigns skip customers who haven't agreed or have unsubscribed", async () => {
    const db = loadDB();
    const pool = (await call("POST", "/api/marketing/campaigns/preview/", { audience: "all_opted_in" })).data;
    const expected = db.customers.filter((c) => c.marketing_opt_in && !c.unsubscribed_at).map((c) => c.email);
    expect(pool.recipients.sort()).toEqual(expected.sort());
    expect(pool.skipped).toBe(db.customers.length - expected.length);
  });
  it("unsubscribing removes the customer from the next campaign", async () => {
    const db = loadDB();
    const c = db.customers.find((x) => x.marketing_opt_in && !x.unsubscribed_at)!;
    await call("POST", `/api/marketing/unsubscribe/${c.unsubscribe_token}/`, {}, null);
    const pool = (await call("POST", "/api/marketing/campaigns/preview/", { audience: "all_opted_in" })).data;
    expect(pool.recipients).not.toContain(c.email);
  });
});

describe("branch payment routing", () => {
  it("a branch inherits the main account until its own account is verified", async () => {
    const b = (await call("POST", "/api/branches/", { name: "Routing Test Branch" })).data;
    const acct = async () => ((await call("GET", "/api/branches/payment-accounts/")).data as any[]).find((a) => a.branch_id === b.id);
    expect((await acct()).routes_to.source).toBe("parent");
    await call("PUT", `/api/branches/${b.id}/payment-account/`, { mode: "own", razorpay_key_id: "rzp_test_ABCDEF123456", razorpay_key_secret: "secret-12345", environment: "test" });
    expect((await acct()).routes_to.source).toBe("parent_fallback");
    const v = await call("POST", `/api/branches/${b.id}/payment-account/verify/`);
    expect(v.status).toBe(200);
    expect((await acct()).routes_to.key_id).toBe("rzp_test_ABCDEF123456");
  });
  it("rejects a key that doesn't match the chosen mode", async () => {
    const b = (await call("POST", "/api/branches/", { name: "Bad Key Branch" })).data;
    await call("PUT", `/api/branches/${b.id}/payment-account/`, { mode: "own", razorpay_key_id: "rzp_live_ABCDEF123456", razorpay_key_secret: "secret-12345", environment: "test" });
    expect((await call("POST", `/api/branches/${b.id}/payment-account/verify/`)).status).toBe(400);
  });
});

describe("delivery partner assignment", () => {
  it("a busy partner can't take a second delivery until freed", async () => {
    const db = loadDB();
    const partner = db.partners.find((p) => p.is_active && p.is_available)!;
    const mk = async () => (await call("POST", "/menu/api/orders/", { order_type: "delivery", customer_name: "D", customer_address: "Kozhikode", items: [{ food_item_id: db.items.find((i) => i.is_available)!.id, quantity: 1 }] }, diner("d@example.com"))).data.id as number;
    const a = await mk(); const b = await mk();
    expect((await call("POST", `/api/orders/${a}/assign-partner/`, { delivery_partner: partner.id })).status).toBe(200);
    expect((await call("POST", `/api/orders/${b}/assign-partner/`, { delivery_partner: partner.id })).status).toBe(400);
    await call("POST", `/api/orders/${a}/unassign-partner/`);
    expect((await call("POST", `/api/orders/${b}/assign-partner/`, { delivery_partner: partner.id })).status).toBe(200);
  });
});
