/**
 * TEMPORARY demo restaurant owner database (localStorage). Powers the demo
 * owner login so every dashboard workflow can be tried without the Django
 * server. Delete with the rest of src/lib/demo once the backend ships.
 */
import { DEMO_WORKING_HOURS as DEFAULT_WORKING_HOURS } from "@live/lib/workingHours";
import { stockKey, type Reservation, type StockMap } from "@live/lib/inventoryRules";

export const DEMO_OWNER_USERNAME = "demo";
export const DEMO_OWNER_EMAIL = "owner@orbitdine.com";
export const DEMO_OWNER_PASSWORD = "demo1234";
export const DEMO_OWNER_TOKEN = "demo-owner-token";
/** Demo staff and rider sessions: `demo-staff-token:s<staff id>` or `demo-staff-token:p<partner id>`. */
export const DEMO_STAFF_TOKEN_PREFIX = "demo-staff-token:";
export const DEMO_OWNER_RESTAURANT_ID = 99100;
export const DEMO_OWNER_TABLE_BASE = 990100; // tables 990101..
export const DEMO_OWNER_ORDER_BASE = 9950000; // orders 9950001..

let ownerDemoAllowed = false;
/** Set by the runtime config; when off, a leftover demo owner token is never treated as a demo session. */
export const allowOwnerDemo = (on: boolean) => { ownerDemoAllowed = on; };
export const isDemoOwnerSession = () => {
  if (!ownerDemoAllowed) return false;
  try { const t = localStorage.getItem("zen_access_token") ?? ""; return t === DEMO_OWNER_TOKEN || t.startsWith(DEMO_STAFF_TOKEN_PREFIX); } catch { return false; }
};
export const isOwnerDemoTable = (id: unknown) => Number(id) > DEMO_OWNER_TABLE_BASE && Number(id) < DEMO_OWNER_TABLE_BASE + 100;
export const isOwnerDemoOrder = (id: unknown) => Number(id) > DEMO_OWNER_ORDER_BASE && Number(id) < DEMO_OWNER_ORDER_BASE + 100000;

export interface DItem {
  id: number; name: string; price: number; original_price: number | null; description: string; category: number;
  is_available: boolean; is_veg: boolean; image: string | null; addons: { id: number; name: string; price: number }[];
}
export interface DIngredient { id: number; name: string; unit: string; low_stock_threshold: number; unit_cost: number; sku?: string; updated_at: string }
export interface DLedger {
  id: number; ingredient_id: number; branch_id: number; delta: number; kind: "adjustment" | "purchase" | "reserve" | "release" | "deduct" | "opening";
  reason?: string; note?: string; user: string; order_id?: number; on_hand_after: number; reserved_after: number; created_at: string;
}
export interface DPurchase { id: number; ingredient_id: number; branch_id: number; quantity: number; unit_cost: number; total_cost: number; supplier?: string; invoice_no?: string; purchased_at: string }
export interface DBranch {
  id: number; name: string; city?: string; address?: string; phone?: string; is_active: boolean; is_main: boolean; created_at: string;
}
export interface DPaymentAccount {
  branch_id: number; mode: "inherit" | "own"; razorpay_key_id: string; key_secret: string; verified: boolean;
  verified_at: string | null; merchant_name: string | null; environment: "test" | "live";
}
export interface DOrderItem { id: number; food_item: number; food_item_name: string; quantity: number; price: number; selected_addons: { id: number; name: string; price: number }[] }
export interface DOrder {
  id: number; order_number: string; restaurant: number; branch_id: number; table: number | null; table_number: string;
  order_type: "dinein" | "pickup" | "delivery"; status: string; customer_name: string; customer_phone: string; customer_email: string;
  customer_address?: string; customer_note?: string; delivery_latitude?: number; delivery_longitude?: number;
  subtotal: number; discount_amount: number; coupon_code?: string; tip_amount: number; total_price: number;
  payment_method: "online" | "cash"; payment_status: "paid" | "pending"; payment_account: string; razorpay_payment_id?: string;
  settlement_status: "settled" | "pending" | "mismatch";
  handover_code?: string; handover_confirmed_at?: string | null;
  /** Who issued the handover code: OrbitDine at order time, or Porter when its booking is accepted. */
  handover_code_source?: "orbitdine" | "porter";
  delivery_partner: number | null; assigned_at?: string | null;
  order_items: DOrderItem[]; created_at: string; updated_at: string; status_history: { status: string; created_at: string }[];
}
export interface DCoupon {
  id: number; code: string; description: string; discount_type: "percent" | "fixed" | "bogo"; value: number;
  minimum_order_amount: number; maximum_discount: number | null; usage_limit: number | null; used_count: number; per_user_limit: number | null;
  valid_from: string | null; valid_until: string | null; applicable_days: number[]; is_active: boolean;
  show_on_menu: boolean; audience: "everyone" | "signed_in" | "selected"; customer_emails: string[];
}
export interface DCustomer { id: number; name: string; email: string; phone: string; marketing_opt_in: boolean; unsubscribed_at: string | null; orders: number; spend: number; last_order_at: string | null; unsubscribe_token: string }
export interface DCampaign {
  id: number; name: string; subject: string; body: string; audience: "all_opted_in" | "selected" | "recent"; customer_emails: string[];
  coupon_id: number | null; status: "draft" | "sent"; sent_at: string | null; recipients: string[]; skipped: number; created_at: string;
}
export interface DStaff {
  id: number; first_name: string; last_name: string; employee_id: string; phone: string; country_code: string; email: string;
  designation: string; role: string; is_active: boolean; shift_status: string; photo: string | null; created_at: string;
  /** Branch this person works at; null = every branch (owner-level). */
  branch_id?: number | null;
  /** Demo-only sign-in secrets. The real server stores hashes and never returns them. */
  pin?: string; password?: string; last_login_at?: string | null;
}
export interface DPartner {
  id: number; first_name: string; last_name: string; phone: string; email: string; vehicle_type: string; vehicle_number: string;
  is_active: boolean; is_available: boolean; latitude: number | null; longitude: number | null; last_location_update: string | null; profile_photo: string | null;
  branch_id?: number | null; pin?: string; last_login_at?: string | null;
}
export interface DNotifyPrefs {
  browser_enabled: boolean; email_enabled: boolean; email_address: string; whatsapp_enabled: boolean; whatsapp_number: string;
  push_enabled: boolean; events: Record<string, boolean>;
}
export interface DOutboxMessage {
  id: number; channel: "email" | "whatsapp"; to: string; event: string; subject: string; body: string;
  order_id?: number; branch_id?: number; status: "delivered" | "skipped"; reason?: string; created_at: string;
}
export interface DInboxNotification { id: number; type: string; title: string; message: string; order_id?: number; branch_id?: number; read: boolean; created_at: string }
export interface DRecipe { id: number; food_item: number; lines: { inventory_item: number; quantity: number; unit: string }[]; version: number; updated_at: string }

export interface OwnerDB {
  v: number; seq: number;
  restaurant: Record<string, unknown>;
  location: Record<string, unknown>; zone: Record<string, unknown>; hours: unknown; settings: Record<string, unknown>;
  categories: { id: number; name: string }[]; items: DItem[]; tables: { id: number; table_number: string; branch_id: number }[];
  orders: DOrder[];
  ingredients: DIngredient[]; stock: StockMap; ledger: DLedger[]; purchases: DPurchase[]; reservations: Reservation[];
  recipes: DRecipe[];
  branches: DBranch[]; overrides: { food_item: number; branch: number; is_available: boolean | null; price: number | null }[];
  categoryOverrides: { category: number; branch: number; is_available: boolean }[];
  payment: Record<string, unknown>; accounts: DPaymentAccount[]; incentive: Record<string, unknown>;
  coupons: DCoupon[]; reviews: Record<string, unknown>[];
  customers: DCustomer[]; campaigns: DCampaign[];
  staff: DStaff[]; partners: DPartner[];
  notify?: { prefs: DNotifyPrefs; outbox: DOutboxMessage[]; inbox: DInboxNotification[] };
}

const KEY = "zen_demo_owner_db";
const VERSION = 1;
const now = () => new Date().toISOString();
const ago = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

function seed(): OwnerDB {
  let seq = 1000;
  const id = () => ++seq;
  const cat = (name: string) => ({ id: id(), name });
  const [biryani, curries, breads, drinks, desserts] = ["Biryani", "Curries", "Breads", "Beverages", "Desserts"].map(cat);
  const item = (name: string, price: number, original: number | null, c: number, veg: boolean, description: string, addons: [string, number][] = []): DItem => ({
    id: id(), name, price, original_price: original, description, category: c, is_available: true, is_veg: veg, image: null,
    addons: addons.map(([n, p]) => ({ id: id(), name: n, price: p })),
  });
  const items = [
    item("Chicken Biryani", 224, 280, biryani.id, false, "Malabar kaima rice, ghee, fried onions", [["Extra raita", 20], ["Boiled egg", 15]]),
    item("Veg Biryani", 180, null, biryani.id, true, "Seasonal vegetables, kaima rice"),
    item("Chicken Curry", 199, 249, curries.id, false, "Nadan coconut gravy"),
    item("Paneer Butter Masala", 210, null, curries.id, true, "Creamy tomato gravy"),
    item("Malabar Parotta", 25, null, breads.id, true, "Layered flaky flatbread"),
    item("Fresh Lime Soda", 54, 60, drinks.id, true, "Sweet or salt"),
    item("Gulab Jamun (2 pcs)", 70, null, desserts.id, true, "Warm, with syrup"),
  ];
  const ing = (name: string, unit: string, threshold: number, cost: number): DIngredient => ({ id: id(), name, unit, low_stock_threshold: threshold, unit_cost: cost, updated_at: now() });
  const rice = ing("Kaima rice", "kg", 3, 140), chicken = ing("Chicken", "kg", 4, 220), ghee = ing("Ghee", "kg", 1, 650),
    onion = ing("Onion", "kg", 3, 40), veg = ing("Mixed vegetables", "kg", 2, 60), paneer = ing("Paneer", "kg", 1, 380),
    flour = ing("Maida flour", "kg", 4, 45), lime = ing("Lime", "pcs", 20, 4), sugar = ing("Sugar", "kg", 2, 44), coconut = ing("Coconut milk", "L", 2, 120);
  const ingredients = [rice, chicken, ghee, onion, veg, paneer, flour, lime, sugar, coconut];
  const main: DBranch = { id: id(), name: "Main — Mavoor Road", city: "Kozhikode", address: "Mavoor Road, Kozhikode", phone: "+91 9000001000", is_active: true, is_main: true, created_at: ago(24 * 90) };
  const beach: DBranch = { id: id(), name: "Beach Road", city: "Kozhikode", address: "Beach Road, Kozhikode", phone: "+91 9000001001", is_active: true, is_main: false, created_at: ago(24 * 20) };
  const opening: Record<number, [number, number]> = {
    [rice.id]: [12, 4], [chicken.id]: [10, 3], [ghee.id]: [2.5, 0.8], [onion.id]: [8, 2], [veg.id]: [5, 1.5], [paneer.id]: [3, 0.5],
    [flour.id]: [15, 1], [lime.id]: [60, 25], [sugar.id]: [6, 1.5], [coconut.id]: [5, 1],
  };
  const stock: StockMap = {};
  const ledger: DLedger[] = [];
  for (const i of ingredients) {
    [main, beach].forEach((b, bi) => {
      const qty = opening[i.id][bi];
      stock[stockKey(i.id, b.id)] = { on_hand: qty, reserved: 0 };
      ledger.push({ id: id(), ingredient_id: i.id, branch_id: b.id, delta: qty, kind: "opening", reason: "correction", note: "Opening stock", user: "demo", on_hand_after: qty, reserved_after: 0, created_at: ago(24 * 7) });
    });
  }
  const purchases: DPurchase[] = [
    { id: id(), ingredient_id: chicken.id, branch_id: main.id, quantity: 10, unit_cost: 220, total_cost: 2200, supplier: "Calicut Poultry", invoice_no: "CP-2211", purchased_at: ago(24 * 2) },
    { id: id(), ingredient_id: rice.id, branch_id: main.id, quantity: 25, unit_cost: 140, total_cost: 3500, supplier: "Big Bazaar Wholesale", invoice_no: "BB-778", purchased_at: ago(24 * 5) },
  ];
  const [chBiryani, vegBiryani, chCurry, pbm, parotta, lime_soda, jamun] = items;
  const recipe = (fi: DItem, lines: [DIngredient, number][]): DRecipe => ({ id: id(), food_item: fi.id, version: 1, updated_at: ago(48), lines: lines.map(([g, q]) => ({ inventory_item: g.id, quantity: q, unit: g.unit })) });
  const recipes = [
    recipe(chBiryani, [[rice, 0.18], [chicken, 0.2], [ghee, 0.02], [onion, 0.05]]),
    recipe(vegBiryani, [[rice, 0.18], [veg, 0.15], [ghee, 0.02]]),
    recipe(chCurry, [[chicken, 0.25], [coconut, 0.1], [onion, 0.05]]),
    recipe(pbm, [[paneer, 0.15], [onion, 0.04]]),
    recipe(parotta, [[flour, 0.08]]),
    recipe(lime_soda, [[lime, 1], [sugar, 0.02]]),
  ];
  void jamun; // no recipe on purpose: shows "not tracked"
  const tables = [1, 2, 3, 4].map((n) => ({ id: DEMO_OWNER_TABLE_BASE + n, table_number: String(n), branch_id: main.id }))
    .concat([1, 2].map((n) => ({ id: DEMO_OWNER_TABLE_BASE + 10 + n, table_number: `B${n}`, branch_id: beach.id })));
  const customers: DCustomer[] = [
    { id: id(), name: "Demo Diner", email: "demo@orbitdine.com", phone: "+91 9000000000", marketing_opt_in: true, unsubscribed_at: null, orders: 3, spend: 1340, last_order_at: ago(30), unsubscribe_token: "u-demo" },
    { id: id(), name: "Anjali Menon", email: "anjali@example.com", phone: "+91 9000000011", marketing_opt_in: true, unsubscribed_at: null, orders: 7, spend: 3890, last_order_at: ago(72), unsubscribe_token: "u-anjali" },
    { id: id(), name: "Faisal K", email: "faisal@example.com", phone: "+91 9000000012", marketing_opt_in: false, unsubscribed_at: null, orders: 2, spend: 560, last_order_at: ago(200), unsubscribe_token: "u-faisal" },
    { id: id(), name: "Rahul Nair", email: "rahul@example.com", phone: "+91 9000000013", marketing_opt_in: true, unsubscribed_at: ago(24 * 3), orders: 4, spend: 1720, last_order_at: ago(500), unsubscribe_token: "u-rahul" },
  ];
  const coupon = (c: Partial<DCoupon> & Pick<DCoupon, "code" | "discount_type" | "value">): DCoupon => ({
    id: id(), description: "", minimum_order_amount: 0, maximum_discount: null, usage_limit: null, used_count: 0, per_user_limit: null,
    valid_from: null, valid_until: null, applicable_days: [0, 1, 2, 3, 4, 5, 6], is_active: true, show_on_menu: true, audience: "everyone", customer_emails: [], ...c,
  });
  const coupons = [
    coupon({ code: "WELCOME10", discount_type: "percent", value: 10, maximum_discount: 100, description: "10% off your order", minimum_order_amount: 200 }),
    coupon({ code: "MEMBERS50", discount_type: "fixed", value: 50, description: "₹50 off for signed-in diners", minimum_order_amount: 300, audience: "signed_in" }),
    coupon({ code: "ANJALI20", discount_type: "percent", value: 20, description: "Thank-you offer for a regular", audience: "selected", customer_emails: ["anjali@example.com", "demo@orbitdine.com"], show_on_menu: true }),
    coupon({ code: "STAFFONLY", discount_type: "percent", value: 30, description: "Hidden code — not shown on the menu", show_on_menu: false }),
  ];
  const partners: DPartner[] = [
    { id: id(), first_name: "Ravi", last_name: "Kumar", phone: "+91 9000002001", email: "ravi@example.com", vehicle_type: "bike", vehicle_number: "KL11AB1234", is_active: true, is_available: true, latitude: 11.258, longitude: 75.785, last_location_update: ago(0.2), profile_photo: null, branch_id: main.id, pin: "2001" },
    { id: id(), first_name: "Shameer", last_name: "P", phone: "+91 9000002002", email: "", vehicle_type: "scooter", vehicle_number: "KL11CD5678", is_active: true, is_available: true, latitude: null, longitude: null, last_location_update: null, profile_photo: null, branch_id: beach.id, pin: "2002" },
  ];
  const staff: DStaff[] = [
    { id: id(), first_name: "Meera", last_name: "Das", employee_id: "EMP001", phone: "9000003001", country_code: "+91", email: "meera@example.com", designation: "Manager", role: "manager", is_active: true, shift_status: "on_shift", photo: null, created_at: ago(24 * 60), branch_id: main.id, pin: "3001", password: "meera1234" },
    { id: id(), first_name: "Arun", last_name: "V", employee_id: "EMP002", phone: "9000003002", country_code: "+91", email: "", designation: "Head chef", role: "chef", is_active: true, shift_status: "off_shift", photo: null, created_at: ago(24 * 40), branch_id: main.id, pin: "3002" },
    { id: id(), first_name: "Nisha", last_name: "R", employee_id: "EMP003", phone: "9000003003", country_code: "+91", email: "nisha@example.com", designation: "Cashier", role: "cashier", is_active: true, shift_status: "on_shift", photo: null, created_at: ago(24 * 18), branch_id: beach.id, pin: "3003" },
    { id: id(), first_name: "Vishnu", last_name: "M", employee_id: "EMP004", phone: "9000003004", country_code: "+91", email: "", designation: "Waiter", role: "waiter", is_active: true, shift_status: "off_shift", photo: null, created_at: ago(24 * 12), branch_id: beach.id, pin: "3004" },
  ];
  const orders: DOrder[] = [];
  const db: OwnerDB = {
    v: VERSION, seq,
    restaurant: {
      id: DEMO_OWNER_RESTAURANT_ID, name: "Orbit Demo Kitchen", cuisine_type: "Kerala", cuisines: ["Kerala", "Biryani", "North Indian"],
      address: "Mavoor Road, Kozhikode, Kerala", phone: "+91 9000001000", email: DEMO_OWNER_EMAIL, about: "Demo restaurant for trying every feature.",
      logo: null, cover_image: null, slug: "zen-demo-kitchen", google_business_url: "", currency: "INR", tax_enabled: false,
      gstin: "32AAKCO1234F1Z5", fssai_license: "11321012000456",
    },
    location: { latitude: 11.2610, longitude: 75.7905, address: "Mavoor Road, Arayidathupalam, Kozhikode, Kerala", city: "Kozhikode", state: "Kerala", country: "India", pincode: "673004", phone_country_code: "+91" },
    zone: { enable_delivery: true, enable_pickup: true, enable_dinein_payment: true, max_delivery_km: 8, free_delivery_km: 3, charge_per_extra_km: 10, minimum_delivery_order: 150, average_prep_minutes: 20 },
    hours: DEFAULT_WORKING_HOURS, settings: {},
    categories: [biryani, curries, breads, drinks, desserts], items, tables, orders,
    ingredients, stock, ledger, purchases, reservations: [], recipes,
    branches: [main, beach], overrides: [{ food_item: chCurry.id, branch: beach.id, is_available: false, price: null }, { food_item: chBiryani.id, branch: beach.id, is_available: null, price: 239 }],
    categoryOverrides: [],
    payment: { razorpay_key_id: "rzp_test_DemoParent01", key_secret: "demo-secret-123", has_webhook_secret: false, accept_online: true, accept_cash_delivery: true, accept_cash_pickup: true, is_active: true, environment: "test", currency: "INR", verified: true, verified_at: ago(24 * 10), merchant_name: "Orbit Demo Kitchen Pvt Ltd", merchant_email: DEMO_OWNER_EMAIL },
    accounts: [
      { branch_id: main.id, mode: "inherit", razorpay_key_id: "", key_secret: "", verified: false, verified_at: null, merchant_name: null, environment: "test" },
      { branch_id: beach.id, mode: "own", razorpay_key_id: "rzp_test_BeachRoad77", key_secret: "beach-secret-77", verified: true, verified_at: ago(24 * 4), merchant_name: "Orbit Beach Road LLP", environment: "test" },
    ],
    incentive: { enabled: true, type: "percent", value: 5, max_discount: 50, min_order: 200, order_types: ["pickup", "delivery"] },
    coupons,
    reviews: [
      { id: id(), customer_name: "Anjali", rating: 5, comment: "Best biryani in town!", owner_response: "", created_at: ago(30), is_published: true, order_id: null, branch_id: main.id },
      { id: id(), customer_name: "Faisal", rating: 3, comment: "A bit late but tasty.", owner_response: "Sorry about the wait!", created_at: ago(90), is_published: true, order_id: null, branch_id: main.id },
      { id: id(), customer_name: "Sneha", rating: 4, comment: "Lovely sea-side seating and quick service.", owner_response: "", created_at: ago(50), is_published: true, order_id: null, branch_id: beach.id },
    ],
    customers, campaigns: [], staff, partners,
  };
  // Seed a few orders so history, payments and reconciliation have data.
  const mk = (n: number, branch: DBranch, type: DOrder["order_type"], status: string, lines: [DItem, number][], hoursAgo: number, pay: DOrder["payment_method"]) => {
    const order_items = lines.map(([it, q]) => ({ id: ++db.seq, food_item: it.id, food_item_name: it.name, quantity: q, price: it.price, selected_addons: [] }));
    const subtotal = order_items.reduce((s, l) => s + l.price * l.quantity, 0);
    const acct = db.accounts.find((a) => a.branch_id === branch.id)!;
    orders.push({
      id: DEMO_OWNER_ORDER_BASE + n, order_number: `ZD-${1000 + n}`, restaurant: DEMO_OWNER_RESTAURANT_ID, branch_id: branch.id,
      table: type === "dinein" ? tables.find((t) => t.branch_id === branch.id)!.id : null, table_number: type === "dinein" ? tables.find((t) => t.branch_id === branch.id)!.table_number : "",
      order_type: type, status, customer_name: ["Anjali Menon", "Demo Diner", "Faisal K"][n % 3], customer_phone: "+91 90000000" + (10 + n), customer_email: ["anjali@example.com", "demo@orbitdine.com", "faisal@example.com"][n % 3],
      customer_address: type === "delivery" ? "12/345 Green Villa, Mavoor Road, Kozhikode" : undefined, delivery_latitude: type === "delivery" ? 11.261 : undefined, delivery_longitude: type === "delivery" ? 75.7905 : undefined,
      subtotal, discount_amount: 0, tip_amount: 0, total_price: subtotal, payment_method: pay, payment_status: pay === "online" || status === "completed" ? "paid" : "pending",
      payment_account: acct.mode === "own" ? acct.razorpay_key_id : String(db.payment.razorpay_key_id), razorpay_payment_id: pay === "online" ? `pay_demo${n}XYZ` : undefined,
      settlement_status: pay === "online" ? (n === 3 ? "mismatch" : "settled") : "pending",
      delivery_partner: null, order_items, created_at: ago(hoursAgo), updated_at: ago(hoursAgo), status_history: [{ status: "pending", created_at: ago(hoursAgo) }],
    });
  };
  mk(1, main, "dinein", "completed", [[chBiryani, 2], [lime_soda, 2]], 26, "online");
  mk(2, main, "pickup", "completed", [[vegBiryani, 1], [parotta, 3]], 20, "cash");
  mk(3, beach, "delivery", "completed", [[chBiryani, 1], [jamun, 1]], 8, "online");
  mk(4, main, "delivery", "pending", [[chCurry, 1], [parotta, 4]], 0.3, "online");
  mk(5, main, "dinein", "pending", [[pbm, 1], [parotta, 2], [lime_soda, 1]], 0.1, "cash");
  return db;
}

export const defaultNotifyPrefs = (): DNotifyPrefs => ({
  browser_enabled: true, email_enabled: false, email_address: DEMO_OWNER_EMAIL, whatsapp_enabled: false, whatsapp_number: "+91 9000001000", push_enabled: false,
  events: { order_received: true, order_confirmed: true, order_preparing: true, order_ready: true, order_out_for_delivery: true, order_delivered: true, refund_completed: true, payment_failed: true, system: true },
});
/** Brings data saved by an earlier demo build up to date without discarding the visitor's changes. */
function upgrade(db: OwnerDB): boolean {
  let changed = false;
  const main = mainBranch(db);
  const pin = (n: number) => String(1000 + (n * 7919) % 9000);
  for (const s of db.staff) {
    if (s.branch_id === undefined) { s.branch_id = main?.id ?? null; changed = true; }
    if (!s.pin && !s.password) { s.pin = pin(s.id); changed = true; }
  }
  for (const p of db.partners) {
    if (p.branch_id === undefined) { p.branch_id = main?.id ?? null; changed = true; }
    if (!p.pin) { p.pin = pin(p.id); changed = true; }
  }
  for (const r of db.reviews) if (r.branch_id === undefined) {
    const o = db.orders.find((x) => x.id === Number(r.order_id));
    r.branch_id = o?.branch_id ?? main?.id ?? null; changed = true;
  }
  if (db.restaurant.gstin === undefined) { db.restaurant.gstin = "32AAKCO1234F1Z5"; db.restaurant.fssai_license = "11321012000456"; changed = true; }
  if (!db.notify) { db.notify = { prefs: defaultNotifyPrefs(), outbox: [], inbox: [] }; changed = true; }
  return changed;
}

export function loadDB(): OwnerDB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const db = JSON.parse(raw) as OwnerDB; if (db.v === VERSION) {
      let changed = false;
      for (const o of db.orders) if (o.order_type !== "dinein" && !o.handover_code) { o.handover_code = String(1000 + Math.floor(Math.random() * 9000)); o.handover_confirmed_at = ["completed", "delivered"].includes(o.status) ? o.updated_at : null; changed = true; }
      if (upgrade(db)) changed = true;
      if (changed) saveDB(db);
      return db;
    } }
  } catch { /* reseed */ }
  const db = seed();
  for (const o of db.orders) if (o.order_type !== "dinein") { o.handover_code = String(1000 + Math.floor(Math.random() * 9000)); o.handover_confirmed_at = o.status === "completed" ? o.updated_at : null; }
  upgrade(db);
  saveDB(db);
  return db;
}
export function saveDB(db: OwnerDB) { localStorage.setItem(KEY, JSON.stringify(db)); }
export function resetDB() { localStorage.removeItem(KEY); return loadDB(); }
export function nextId(db: OwnerDB) { db.seq += 1; return db.seq; }
export const mainBranch = (db: OwnerDB) => db.branches.find((b) => b.is_main) ?? db.branches[0];
