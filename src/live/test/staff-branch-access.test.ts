import { beforeEach, describe, expect, it } from "vitest";
import { handleOwnerDemo, handoverFor, recordDemoReview, setOrderStatus } from "@live/lib/demo/owner/routes";
import { DEMO_OWNER_RESTAURANT_ID, loadDB, saveDB } from "@live/lib/demo/owner/db";
import { selectDemoProvider } from "@live/lib/demo/owner/dispatch";
import { canWrite, homeForRole, ridersOnly, tabsForRole } from "@live/lib/staffAccess";

type Res = { status: number; data: any };
const OWNER = "Bearer demo-owner-token";
const call = async (method: string, url: string, body?: unknown, auth: string | null = OWNER): Promise<Res> => {
  const u = new URL(url, "https://api.test");
  const path = u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/`;
  const r = await handleOwnerDemo({ method, path, query: u.searchParams, body, auth });
  if (!r) throw new Error(`No demo route for ${method} ${path}`);
  return r as Res;
};
const signIn = async (identifier: string, secret: string) => {
  const r = await call("POST", "/api/staff/login/", { identifier, secret }, null);
  return { res: r, auth: `Bearer ${r.data.access}` };
};
const branches = () => { const db = loadDB(); return { main: db.branches.find((b) => b.is_main)!, beach: db.branches.find((b) => !b.is_main)! }; };

beforeEach(() => localStorage.clear());

describe("staff and rider sign-in", () => {
  it("signs staff in with employee ID or phone plus the PIN or password the owner set", async () => {
    const byId = await signIn("EMP001", "3001");
    expect(byId.res.status).toBe(200);
    expect(byId.res.data.staff).toMatchObject({ role: "manager", branch_name: "Main — Mavoor Road" });
    expect((await signIn("9000003001", "meera1234")).res.status).toBe(200);
    expect((await signIn("EMP001", "0000")).res.status).toBe(400);
    expect((await signIn("EMP999", "3001")).res.status).toBe(400);
  });
  it("signs the restaurant's own riders in with phone and PIN as the delivery role", async () => {
    const r = await signIn("+91 9000002001", "2001");
    expect(r.res.data.staff.role).toBe("delivery");
    const me = await call("GET", "/api/staff/me/", undefined, r.auth);
    expect(me.data).toMatchObject({ role: "delivery", branch_name: "Main — Mavoor Road" });
  });
  it("refuses a switched-off account", async () => {
    const staff = (await call("GET", "/api/staff/")).data.find((s: any) => s.employee_id === "EMP002");
    await call("PATCH", `/api/staff/${staff.id}/update/`, { is_active: false });
    expect((await signIn("EMP002", "3002")).res.status).toBe(403);
  });
  it("never returns a PIN or password, only whether one is set", async () => {
    const list = (await call("GET", "/api/staff/")).data as any[];
    expect(list.every((s) => s.pin === undefined && s.password === undefined)).toBe(true);
    expect(list.find((s) => s.employee_id === "EMP001")).toMatchObject({ has_pin: true, has_password: true });
    const partners = (await call("GET", "/api/delivery-partners/")).data.delivery_partners as any[];
    expect(partners.every((p) => p.pin === undefined && p.has_pin === true)).toBe(true);
  });
  it("requires a 4-digit PIN and a password of at least 8 characters", async () => {
    const base = { first_name: "Test", last_name: "Person", phone: "9000009999", role: "waiter" };
    expect((await call("POST", "/api/staff/create/", { ...base, pin: "123" })).status).toBe(400);
    expect((await call("POST", "/api/staff/create/", { ...base, password: "short" })).status).toBe(400);
    const ok = await call("POST", "/api/staff/create/", { ...base, employee_id: "EMP050", pin: "4821", branch: branches().beach.id });
    expect(ok.status).toBe(201);
    expect(ok.data.branch_name).toBe("Beach Road");
    expect((await signIn("EMP050", "4821")).res.data.staff.branch_id).toBe(branches().beach.id);
  });
});

describe("branch limits", () => {
  it("shows branch staff only their own branch, whatever branch the request names", async () => {
    const { main, beach } = branches();
    const { auth } = await signIn("EMP003", "3003"); // cashier at Beach Road
    const orders = (await call("GET", `/menu/api/orders/?branch=${main.id}`, undefined, auth)).data as any[];
    expect(orders.length).toBeGreaterThan(0);
    expect(orders.every((o) => o.branch_id === beach.id)).toBe(true);
    const tables = (await call("GET", "/menu/api/tables/", undefined, auth)).data as any[];
    expect(tables.map((t) => t.table_number).sort()).toEqual(["B1", "B2"]);
    const reviews = (await call("GET", "/api/reviews/", undefined, auth)).data.reviews as any[];
    expect(reviews.map((r) => r.customer_name)).toEqual(["Sneha"]);
  });
  it("lets the owner see all branches or narrow to one", async () => {
    const { beach } = branches();
    const all = (await call("GET", "/menu/api/orders/")).data as any[];
    const one = (await call("GET", `/menu/api/orders/?branch=${beach.id}`)).data as any[];
    expect(new Set(all.map((o) => o.branch_id)).size).toBe(2);
    expect(one.length).toBeLessThan(all.length);
    expect(one.every((o) => o.branch_id === beach.id)).toBe(true);
    expect((await call("GET", `/api/staff/?branch=${beach.id}`)).data.every((s: any) => s.branch_id === beach.id)).toBe(true);
  });
  it("adds a table to the chosen branch and allows the same table number at another branch", async () => {
    const { main, beach } = branches();
    const made = await call("POST", "/menu/api/tables/", { table_number: 1, branch: beach.id });
    expect(made.status).toBe(201);
    expect(made.data).toMatchObject({ branch_id: beach.id, branch_name: "Beach Road" });
    expect((await call("POST", "/menu/api/tables/", { table_number: 1, branch: main.id })).status).not.toBe(201);
    // The QR of a table opens the menu of that table's branch.
    const menu = (await import("@live/lib/demo/owner/routes")).ownerPublicMenu(loadDB(), made.data.id);
    expect(menu).toMatchObject({ branch_id: beach.id, branch_name: "Beach Road" });
  });
});

describe("role permissions", () => {
  it("maps each role to its own screens and landing page", () => {
    expect(tabsForRole("owner")).toBeUndefined();
    expect(tabsForRole("chef")).toEqual(["kitchen"]);
    expect(tabsForRole("cashier")).toEqual(["orders", "payment-history", "receipts"]);
    expect(tabsForRole("manager")).not.toContain("subscription");
    expect(tabsForRole("manager")).not.toContain("payments");
    expect(homeForRole("delivery")).toBe("/staff/deliveries");
    expect(homeForRole("chef")).toBe("/kitchen");
    expect(homeForRole("cashier")).toBe("/dashboard?tab=orders");
    expect(homeForRole("owner")).toBe("/dashboard");
  });
  it("blocks changes outside a role", async () => {
    const cashier = (await signIn("EMP003", "3003")).auth;
    const manager = (await signIn("EMP001", "3001")).auth;
    const rider = (await signIn("9000002001", "2001")).auth;
    const meera = (await call("GET", "/api/staff/")).data.find((s: any) => s.employee_id === "EMP001");
    expect((await call("POST", "/api/staff/create/", { first_name: "X", pin: "1111" }, cashier)).status).toBe(403);
    expect((await call("PATCH", `/api/staff/${meera.id}/update/`, { pin: "9999" }, manager)).status).toBe(403);
    expect((await call("PATCH", "/menu/api/restaurant/", { name: "Hacked" }, manager)).status).toBe(403);
    expect((await call("PATCH", "/menu/api/restaurant/", { name: "Hacked" }, rider)).status).toBe(403);
    expect(loadDB().restaurant.name).toBe("Orbit Demo Kitchen");
    expect(canWrite("manager", "/menu/api/items/")).toBe(true);
    expect(canWrite("chef", "/menu/api/items/")).toBe(false);
    expect(canWrite("waiter", "/menu/api/orders/")).toBe(true);
    expect(ridersOnly("/api/delivery/assignments/1/start/")).toBe(true);
    expect(ridersOnly("/menu/api/orders/1/")).toBe(false);
  });
});

describe("handover code", () => {
  const ORDER = 9950004; // seeded delivery order at the main branch
  const assign = async () => {
    const ravi = loadDB().partners.find((p) => p.first_name === "Ravi")!;
    expect((await call("POST", `/api/orders/${ORDER}/assign-partner/`, { delivery_partner: ravi.id })).status).toBe(200);
    return (await signIn("9000002001", "2001")).auth;
  };
  it("shows a rider only the trips assigned to them, without the code", async () => {
    const other = (await signIn("9000002002", "2002")).auth;
    const rider = await assign();
    const mine = (await call("GET", "/api/delivery/my-assignments/", undefined, rider)).data as any[];
    expect(mine.map((d) => d.order_id)).toEqual([ORDER]);
    expect(JSON.stringify(mine)).not.toContain(loadDB().orders.find((o) => o.id === ORDER)!.handover_code!);
    expect((await call("GET", "/api/delivery/my-assignments/", undefined, other)).data).toEqual([]);
  });
  it("marks a delivery delivered only with the diner's 4-digit code", async () => {
    const rider = await assign();
    expect((await call("POST", `/api/delivery/assignments/${ORDER}/start/`, undefined, rider)).status).toBe(200);
    const code = loadDB().orders.find((o) => o.id === ORDER)!.handover_code!;
    const wrong = code === "1234" ? "4321" : "1234";
    expect((await call("POST", `/api/delivery/assignments/${ORDER}/delivered/`, undefined, rider)).status).toBe(400);
    expect((await call("POST", `/api/delivery/assignments/${ORDER}/delivered/`, { handover_code: wrong }, rider)).status).toBe(400);
    expect(loadDB().orders.find((o) => o.id === ORDER)!.status).not.toBe("completed");
    expect((await call("POST", `/api/delivery/assignments/${ORDER}/delivered/`, { handover_code: code }, rider)).status).toBe(200);
    const done = loadDB().orders.find((o) => o.id === ORDER)!;
    expect(done.status).toBe("completed");
    expect(done.handover_confirmed_at).toBeTruthy();
  });
  it("shows the diner Porter's code as soon as Porter accepts the booking", async () => {
    const before = (await call("GET", `/menu/api/orders/${ORDER}/public/`, undefined, null)).data;
    expect(before.handover_code_source).toBe("orbitdine");
    const db = loadDB();
    const order = db.orders.find((o) => o.id === ORDER)!;
    selectDemoProvider(order, "porter", "success");
    expect(setOrderStatus(db, order, "ready")).toBeNull(); // Porter is booked when food is ready
    saveDB(db);
    const after = (await call("GET", `/menu/api/orders/${ORDER}/public/`, undefined, null)).data;
    expect(after.handover_code_source).toBe("porter");
    expect(after.handover_code).toMatch(/^\d{4}$/);
    expect(after.handover_code).toBe(handoverFor(loadDB().orders.find((o) => o.id === ORDER)!).code);
    // Porter trips are not the restaurant riders' to confirm.
    const rider = (await signIn("9000002001", "2001")).auth;
    expect((await call("GET", "/api/delivery/my-assignments/", undefined, rider)).data).toEqual([]);
  });
});

describe("reviews belong to one branch", () => {
  const publicList = (q = "") => call("GET", `/api/restaurants/${DEMO_OWNER_RESTAURANT_ID}/reviews/${q}`, undefined, null);
  it("shows diners only the reviews of the branch whose menu is open", async () => {
    const { main, beach } = branches();
    const atBeach = (await publicList(`?branch=${beach.id}`)).data;
    expect(atBeach.reviews.map((r: any) => r.customer_name)).toEqual(["Sneha"]);
    expect(atBeach).toMatchObject({ count: 1, average_rating: 4, branch_name: "Beach Road" });
    const atMain = (await publicList(`?branch=${main.id}`)).data;
    expect(atMain.reviews.map((r: any) => r.customer_name).sort()).toEqual(["Anjali", "Faisal"]);
    expect((await publicList()).data.branch_id).toBe(main.id);
  });
  it("files a diner's review under the branch that served the order", async () => {
    const { main, beach } = branches();
    recordDemoReview(9950003, { rating: 5, comment: "Great at the beach" }, "Demo Diner"); // order 3 was served by Beach Road
    expect((await publicList(`?branch=${beach.id}`)).data.count).toBe(2);
    expect((await publicList(`?branch=${main.id}`)).data.count).toBe(2);
    recordDemoReview(9950003, { rating: 1, comment: "again" }); // one review per order
    expect((await publicList(`?branch=${beach.id}`)).data.count).toBe(2);
  });
});

describe("email and WhatsApp alerts", () => {
  const placeOrder = async () => {
    const db = loadDB();
    return call("POST", "/menu/api/orders/", { restaurant: DEMO_OWNER_RESTAURANT_ID, table: db.tables[0]!.id, items: [{ food_item_id: db.items[4]!.id, quantity: 1 }] }, null);
  };
  it("saves preferences and sends a test only on a channel that is on and has a destination", async () => {
    expect((await call("POST", "/menu/api/notifications/test/", { channel: "email" })).status).toBe(400);
    expect((await call("PATCH", "/menu/api/notifications/preferences/", { whatsapp_enabled: true, whatsapp_number: "" })).status).toBe(400);
    const saved = await call("PATCH", "/menu/api/notifications/preferences/", { email_enabled: true, email_address: "alerts@orbit.test" });
    expect(saved.data).toMatchObject({ email_enabled: true, email_address: "alerts@orbit.test" });
    expect((await call("GET", "/menu/api/notifications/preferences/")).data.email_enabled).toBe(true);
    const test = await call("POST", "/menu/api/notifications/test/", { channel: "email" });
    expect(test.data.delivery).toMatchObject({ channel: "email", to: "alerts@orbit.test", status: "delivered" });
    expect((await call("POST", "/menu/api/notifications/test/", { channel: "whatsapp" })).status).toBe(400);
  });
  it("sends an order alert on every enabled channel and none when the event is switched off", async () => {
    expect((await placeOrder()).status).toBe(201);
    expect((await call("GET", "/menu/api/notifications/deliveries/")).data).toEqual([]);
    await call("PATCH", "/menu/api/notifications/preferences/", { email_enabled: true, email_address: "alerts@orbit.test", whatsapp_enabled: true, whatsapp_number: "+91 9000001000" });
    expect((await placeOrder()).status).toBe(201);
    const sent = (await call("GET", "/menu/api/notifications/deliveries/")).data as any[];
    expect(sent.map((m) => m.channel).sort()).toEqual(["email", "whatsapp"]);
    expect(sent[0].subject).toContain("Orbit Demo Kitchen");
    expect(sent[0].branch_name).toBe("Main — Mavoor Road");
    await call("PATCH", "/menu/api/notifications/preferences/", { events: { order_received: false } });
    await placeOrder();
    expect((await call("GET", "/menu/api/notifications/deliveries/")).data).toHaveLength(2);
    expect((await call("GET", "/menu/api/notifications/")).data.length).toBeGreaterThan(0);
  });
});

describe("branded invoice", () => {
  it("carries the restaurant's name and tax numbers with the branch that served the order", async () => {
    const inv = (await call("GET", "/payments/receipt/9950003/")).data; // served by Beach Road, paid online
    expect(inv.restaurant).toMatchObject({ name: "Orbit Demo Kitchen", gstin: "32AAKCO1234F1Z5", fssai_license: "11321012000456" });
    expect(inv.branch).toMatchObject({ name: "Beach Road", address: "Beach Road, Kozhikode" });
    expect(inv.items.reduce((s: number, i: any) => s + i.line_total, 0)).toBe(inv.subtotal);
    expect(inv.total).toBe(inv.subtotal - inv.discount + inv.delivery_fee + inv.tip);
    expect(inv.payment_method).toBe("online");
    await call("PATCH", "/menu/api/restaurant/", { name: "Spice Route" });
    expect((await call("GET", "/payments/receipt/9950003/")).data.restaurant.name).toBe("Spice Route");
  });
});
