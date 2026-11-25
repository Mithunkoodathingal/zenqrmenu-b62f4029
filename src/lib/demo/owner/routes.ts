/**
 * TEMPORARY in-browser demo server for the demo owner account. Implements the
 * same URLs and response shapes the Django backend uses (or is planned to use)
 * so screens are exercised exactly as they will be against the real server.
 * Unknown routes answer 404, so screens still show their honest "not available
 * yet" state. Delete with src/lib/demo once the backend ships.
 */
import {
  DEMO_OWNER_EMAIL, DEMO_OWNER_ORDER_BASE, DEMO_OWNER_PASSWORD, DEMO_OWNER_RESTAURANT_ID, DEMO_OWNER_TOKEN, DEMO_OWNER_USERNAME,
  loadDB, mainBranch, nextId, saveDB, resetDB,
  type DCoupon, type DItem, type DOrder, type OwnerDB,
} from "./db";
import {
  applyOrderStatus, available, level, orderUsage, portionsAvailable, StockError, shortfalls, stockKey, stockStatus,
} from "@/lib/inventoryRules";
import { normalizePricing } from "@/lib/pricing";
import { extractMenuItemType } from "@/lib/menuItemType";
import { syncDemoDispatch, getDemoDispatch } from "./dispatch";
import { calculateDemoDeliveryQuote } from "../deliveryQuote";

export interface DemoRequest { method: string; path: string; query: URLSearchParams; body: unknown; auth: string | null }
export interface DemoResponse { status: number; data: unknown }
type Ctx = DemoRequest & { db: OwnerDB; p: string[]; email: string | null };
type Handler = (c: Ctx) => DemoResponse | Promise<DemoResponse>;

const ok = (data: unknown, status = 200): DemoResponse => ({ status, data });
const bad = (detail: string, status = 400): DemoResponse => ({ status, data: { detail, error: detail } });
const nowIso = () => new Date().toISOString();
const num = (v: unknown, d = 0) => (v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? d : Number(v));
const B = (c: Ctx) => (c.body ?? {}) as Record<string, any>;

// ─── Customer identity (demo customer tokens) ───────────────────────────────
export function emailFromCustomerToken(auth: string | null): string | null {
  const t = auth?.replace(/^Bearer\s+/i, "") ?? "";
  if (t === "demo-customer-token") return "demo@zenqrmenu.com";
  if (t.startsWith("demo-customer-token:")) return t.slice("demo-customer-token:".length);
  return null;
}

// ─── Serializers ────────────────────────────────────────────────────────────
const branchName = (db: OwnerDB, id: number) => db.branches.find((b) => b.id === id)?.name ?? "—";
const branchParam = (c: Ctx) => {
  const raw = c.query.get("branch") ?? (B(c).branch as string | undefined);
  const id = num(raw, NaN);
  return c.db.branches.some((b) => b.id === id) ? id : mainBranch(c.db).id;
};

function ingredientRow(db: OwnerDB, id: number, branch: number) {
  const i = db.ingredients.find((x) => x.id === id)!;
  const l = level(db.stock, id, branch);
  return {
    id: i.id, name: i.name, unit: i.unit, unit_cost: i.unit_cost, sku: i.sku ?? "", low_stock_threshold: i.low_stock_threshold,
    stock: l.on_hand, reserved: l.reserved, available: available(l), status: stockStatus(l, i.low_stock_threshold),
    branch_id: branch, branch_name: branchName(db, branch), updated_at: i.updated_at,
    linked_menu_item_ids: db.recipes.filter((r) => r.lines.some((x) => x.inventory_item === id)).map((r) => r.food_item),
  };
}

function ledgerRow(db: OwnerDB, e: OwnerDB["ledger"][number]) {
  const KIND: Record<string, string> = { reserve: "reserved", release: "released", deduct: "consumed", purchase: "restock", opening: "correction" };
  return {
    ...e, ingredient_name: db.ingredients.find((i) => i.id === e.ingredient_id)?.name ?? "Deleted ingredient",
    unit: db.ingredients.find((i) => i.id === e.ingredient_id)?.unit ?? "", branch_name: branchName(db, e.branch_id),
    reason: e.kind === "adjustment" ? e.reason : KIND[e.kind] ?? e.kind,
  };
}

function itemOut(db: OwnerDB, i: DItem) {
  return { ...i, ...normalizePricing(i), recipe_id: db.recipes.find((r) => r.food_item === i.id)?.id ?? null };
}

function effectiveItem(db: OwnerDB, i: DItem, branch: number) {
  const o = db.overrides.find((x) => x.food_item === i.id && x.branch === branch);
  const catOff = db.categoryOverrides.some((x) => x.category === i.category && x.branch === branch && !x.is_available);
  const recipe = db.recipes.find((r) => r.food_item === i.id);
  const portions = portionsAvailable(db.stock, branch, recipe);
  const price = o?.price ?? i.price;
  const pricing = normalizePricing({ price, original_price: i.original_price });
  const reason = !i.is_available ? "Paused by restaurant" : o?.is_available === false ? "Not served at this branch"
    : catOff ? "Category hidden at this branch" : portions < 1 ? "Out of stock" : null;
  return { ...i, ...pricing, is_available: !reason, unavailable_reason: reason, portions_left: Number.isFinite(portions) ? portions : null };
}

function accountFor(db: OwnerDB, branch: number) {
  const a = db.accounts.find((x) => x.branch_id === branch);
  const parent = db.payment;
  if (a?.mode === "own" && a.verified) return { key_id: a.razorpay_key_id, merchant: a.merchant_name ?? "Branch account", source: "branch" as const };
  return { key_id: String(parent.razorpay_key_id ?? ""), merchant: String(parent.merchant_name ?? "Parent account"), source: (a?.mode === "own" ? "parent_fallback" : "parent") as "parent" | "parent_fallback" };
}

function partnerRow(db: OwnerDB, id: number | null) {
  const p = db.partners.find((x) => x.id === id);
  return p ? { id: p.id, name: `${p.first_name} ${p.last_name}`.trim(), phone: p.phone, photo: p.profile_photo, latitude: p.latitude, longitude: p.longitude, updated_at: p.last_location_update } : null;
}

export function orderOut(db: OwnerDB, o: DOrder) {
  const res = db.reservations.find((r) => r.order_id === o.id);
  const dispatch = getDemoDispatch(o.id);
  return {
    ...o, delivery_status: dispatch?.state, handover_confirmed: !!o.handover_confirmed_at,
    items: o.order_items.map((i) => ({ ...i, name: i.food_item_name })), total_price_cached: o.total_price, grand_total: o.total_price,
    branch_name: branchName(db, o.branch_id), kitchen_status: o.status, delivery_partner: partnerRow(db, o.delivery_partner),
    delivery_partner_id: o.delivery_partner, stock_state: res?.state ?? (orderUsage(o.order_items, db.recipes).length ? "not_reserved" : "no_recipe"),
    restaurant_name: db.restaurant.name, restaurant_latitude: db.location.latitude, restaurant_longitude: db.location.longitude,
  };
}

function couponOut(c: DCoupon) { return c; }

// ─── Coupons ────────────────────────────────────────────────────────────────
export function validateCoupon(db: OwnerDB, code: string, amount: number, email: string | null, items: { price: number; quantity: number }[] = []) {
  const c = db.coupons.find((x) => x.code.toLowerCase() === code.trim().toLowerCase());
  if (!c || !c.is_active) return { error: "This coupon code isn't valid." };
  if (!email) return { error: "Sign in with a verified customer account to use coupons." };
  const t = Date.now();
  if (c.valid_from && t < Date.parse(c.valid_from)) return { error: "This coupon hasn't started yet." };
  if (c.valid_until && t > Date.parse(c.valid_until)) return { error: "This coupon has expired." };
  if (!c.applicable_days.includes(new Date().getDay())) return { error: "This coupon can't be used today." };
  if (amount < c.minimum_order_amount) return { error: `Add ₹${(c.minimum_order_amount - amount).toFixed(0)} more to use this coupon.` };
  if (c.usage_limit !== null && c.used_count >= c.usage_limit) return { error: "This coupon has been fully used." };
  if (c.audience === "selected" && !c.customer_emails.map((e) => e.toLowerCase()).includes(email.toLowerCase())) return { error: "This offer isn't available on your account." };
  if (c.per_user_limit !== null) {
    const used = db.orders.filter((o) => o.coupon_code === c.code && o.customer_email.toLowerCase() === email.toLowerCase() && o.status !== "cancelled").length;
    if (used >= c.per_user_limit) return { error: "You've already used this coupon." };
  }
  let discount = 0;
  if (c.discount_type === "percent") discount = amount * (c.value / 100);
  else if (c.discount_type === "fixed") discount = c.value;
  else discount = items.length && items.reduce((n, i) => n + i.quantity, 0) >= 2 ? Math.min(...items.map((i) => i.price)) : 0;
  if (c.maximum_discount) discount = Math.min(discount, c.maximum_discount);
  discount = Math.round(Math.min(discount, amount) * 100) / 100;
  return { coupon: c, discount };
}

function visibleOffers(db: OwnerDB, email: string | null) {
  const live = db.coupons.filter((c) => c.is_active && c.show_on_menu && (!c.valid_until || Date.parse(c.valid_until) > Date.now()));
  const forMe = live.filter((c) => c.audience === "everyone" || (email && c.audience === "signed_in")
    || (email && c.audience === "selected" && c.customer_emails.map((e) => e.toLowerCase()).includes(email.toLowerCase())));
  const locked = email ? 0 : live.filter((c) => c.audience !== "everyone").length;
  return { offers: forMe.map((c) => ({ code: c.code, description: c.description, discount_type: c.discount_type, value: c.value, minimum_order_amount: c.minimum_order_amount, audience: c.audience, personal: c.audience === "selected" })), locked_count: locked };
}

// ─── Orders ─────────────────────────────────────────────────────────────────
function ledgerFromStock(db: OwnerDB, kind: "reserve" | "deduct" | "release", order: DOrder, lines: { ingredient_id: number; quantity: number }[]) {
  for (const l of lines) {
    const after = level(db.stock, l.ingredient_id, order.branch_id);
    db.ledger.unshift({
      id: nextId(db), ingredient_id: l.ingredient_id, branch_id: order.branch_id, delta: kind === "deduct" ? -l.quantity : 0, kind,
      note: `${kind === "reserve" ? "Held" : kind === "deduct" ? "Used" : "Returned"} ${l.quantity} for order ${order.order_number}`,
      user: "system", order_id: order.id, on_hand_after: after.on_hand, reserved_after: after.reserved, created_at: nowIso(),
    });
  }
}

function shortfallMessage(db: OwnerDB, order: DOrder) {
  const usage = orderUsage(order.order_items, db.recipes);
  const s = shortfalls(db.stock, order.branch_id, usage);
  return `Not enough stock at ${branchName(db, order.branch_id)}: ` + s.map((x) => {
    const i = db.ingredients.find((g) => g.id === x.ingredient_id);
    return `${i?.name} needs ${x.quantity} ${i?.unit}, ${x.available} available`;
  }).join("; ") + ". Record a purchase or adjust stock, then try again.";
}

export function setOrderStatus(db: OwnerDB, order: DOrder, status: string): DemoResponse | null {
  // Pickup/delivery only finish through the diner's 4-digit handover code.
  if ((status === "completed" || status === "delivered") && order.handover_code && !order.handover_confirmed_at)
    return bad("This order finishes when the diner's 4-digit handover code is confirmed.", 409);
  const prev = db.reservations.find((r) => r.order_id === order.id) ?? null;
  try {
    const r = applyOrderStatus(db.stock, prev, { id: order.id, branch_id: order.branch_id, usage: orderUsage(order.order_items, db.recipes) }, status);
    db.stock = r.stock;
    db.reservations = db.reservations.filter((x) => x.order_id !== order.id).concat(r.reservation ? [r.reservation] : []);
    if (r.kind && r.reservation) ledgerFromStock(db, r.kind, order, r.reservation.lines);
  } catch (e) {
    if (e instanceof StockError) return bad(shortfallMessage(db, order), 409);
    throw e;
  }
  order.status = status; order.updated_at = nowIso();
  order.status_history.push({ status, created_at: order.updated_at });
  if (status === "completed" && order.payment_method === "cash") order.payment_status = "paid";
  if (["completed", "cancelled"].includes(status) && order.delivery_partner) {
    const p = db.partners.find((x) => x.id === order.delivery_partner); if (p) p.is_available = true;
  }
  syncDemoDispatch(order);
  return null;
}

export function createOwnerOrder(db: OwnerDB, b: Record<string, any>, email: string | null, profile?: { name?: string; phone?: string; marketing_opt_in?: boolean }): DemoResponse {
  const table = b.table ? db.tables.find((t) => t.id === Number(b.table)) : null;
  const type = (b.order_type ?? (table ? "dinein" : "pickup")) as DOrder["order_type"];
  if (type !== "dinein" && !email) return bad("Sign in to place pickup or delivery orders.", 401);
  const branchId = table?.branch_id ?? (db.branches.some((x) => x.id === Number(b.branch)) ? Number(b.branch) : mainBranch(db).id);
  const lines: DOrder["order_items"] = [];
  for (const l of (b.items ?? []) as { food_item_id: number; quantity: number; selected_addons_ids?: number[] }[]) {
    const base = db.items.find((i) => i.id === Number(l.food_item_id));
    if (!base) return bad("An item in your basket no longer exists.");
    const eff = effectiveItem(db, base, branchId);
    if (!eff.is_available) return bad(`${base.name} is unavailable: ${eff.unavailable_reason}.`);
    if (eff.portions_left !== null && eff.portions_left < l.quantity) return bad(`Only ${eff.portions_left} × ${base.name} left today.`);
    const addons = base.addons.filter((a) => (l.selected_addons_ids ?? []).includes(a.id));
    lines.push({ id: nextId(db), food_item: base.id, food_item_name: base.name, quantity: l.quantity, price: eff.price + addons.reduce((s, a) => s + a.price, 0), selected_addons: addons });
  }
  if (!lines.length) return bad("Your basket is empty.");
  const subtotal = Math.round(lines.reduce((s, l) => s + l.price * l.quantity, 0) * 100) / 100;
  let discount = 0; let couponCode: string | undefined;
  if (b.coupon_code) {
    const v = validateCoupon(db, String(b.coupon_code), subtotal, email, lines);
    if ("error" in v) return bad(v.error!);
    discount = v.discount; couponCode = v.coupon.code; v.coupon.used_count += 1;
  }
  const tip = num(b.tip_amount);
  const deliveryQuote = type === "delivery" && b.delivery_latitude != null && b.delivery_longitude != null ? calculateDemoDeliveryQuote({ latitude: Number(db.location.latitude), longitude: Number(db.location.longitude), max_km: Number(db.zone.max_delivery_km), free_km: Number(db.zone.free_delivery_km), per_km: Number(db.zone.charge_per_extra_km), minimum: Number(db.zone.minimum_delivery_order), prep: Number(db.zone.average_prep_minutes), enabled: !!db.zone.enable_delivery }, { latitude: Number(b.delivery_latitude), longitude: Number(b.delivery_longitude) }) : null;
  if (deliveryQuote && !deliveryQuote.inside_area) return bad("This address is outside the restaurant's delivery area.");
  if (deliveryQuote && subtotal < deliveryQuote.minimum_order_amount) return bad("The basket is below the delivery minimum.");
  const acct = accountFor(db, branchId);
  const pay = b.payment_method === "online" ? "online" : "cash";
  const id = DEMO_OWNER_ORDER_BASE + 1 + db.orders.reduce((m, o) => Math.max(m, o.id - DEMO_OWNER_ORDER_BASE), 0);
  const order: DOrder = {
    id, order_number: `ZD-${1000 + id - DEMO_OWNER_ORDER_BASE}`, restaurant: DEMO_OWNER_RESTAURANT_ID, branch_id: branchId,
    table: table?.id ?? null, table_number: table?.table_number ?? "", order_type: type, status: "pending",
    customer_name: b.customer_name ?? "", customer_phone: b.customer_phone ?? "", customer_email: email ?? b.customer_email ?? "",
    customer_address: b.customer_address, customer_note: b.customer_note, subtotal, discount_amount: discount, coupon_code: couponCode,
    delivery_latitude: b.delivery_latitude, delivery_longitude: b.delivery_longitude,
    tip_amount: tip, total_price: Math.max(0, subtotal - discount + tip + (deliveryQuote?.delivery_charge ?? 0)), payment_method: pay, payment_status: "pending",
    payment_account: acct.key_id, razorpay_payment_id: pay === "online" ? `pay_demo${id}` : undefined, settlement_status: "pending",
    delivery_partner: null, order_items: lines,
    ...(type !== "dinein" ? { handover_code: String(1000 + Math.floor(Math.random() * 9000)), handover_confirmed_at: null } : {}), created_at: nowIso(), updated_at: nowIso(), status_history: [{ status: "pending", created_at: nowIso() }],
  };
  db.orders.push(order);
  if (email) {
    const c = db.customers.find((x) => x.email.toLowerCase() === email.toLowerCase());
    if (c) { c.orders += 1; c.spend += order.total_price; c.last_order_at = order.created_at; if (profile?.marketing_opt_in !== undefined && !c.unsubscribed_at) c.marketing_opt_in = profile.marketing_opt_in; }
    else db.customers.push({ id: nextId(db), name: profile?.name || order.customer_name || email.split("@")[0], email, phone: profile?.phone || order.customer_phone, marketing_opt_in: !!profile?.marketing_opt_in, unsubscribed_at: null, orders: 1, spend: order.total_price, last_order_at: order.created_at, unsubscribe_token: `u-${nextId(db)}` });
  }
  return ok(orderOut(db, order), 201);
}

export function ownerPublicMenu(db: OwnerDB, tableId: number) {
  const table = db.tables.find((t) => t.id === tableId) ?? db.tables[0];
  const items = db.items.map((i) => effectiveItem(db, i, table.branch_id));
  return {
    restaurant: { id: DEMO_OWNER_RESTAURANT_ID, name: String(db.restaurant.name), address: String(db.restaurant.address ?? ""), logo: db.restaurant.logo as string | null, cover_image: db.restaurant.cover_image as string | null, phone: String(db.restaurant.phone ?? ""), email: String(db.restaurant.email ?? ""), cuisines: db.restaurant.cuisines as string[] },
    table_number: table.table_number, branch_name: branchName(db, table.branch_id),
    categories: db.categories.filter((c) => !db.categoryOverrides.some((x) => x.category === c.id && x.branch === table.branch_id && !x.is_available)),
    items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, original_price: i.original_price, description: extractMenuItemType(i.description).description, category: i.category, is_available: i.is_available, image: i.image, is_veg: i.is_veg, addons: i.addons, unavailable_reason: i.unavailable_reason })),
  };
}

// ─── Route table ────────────────────────────────────────────────────────────
const R: [string, RegExp, Handler][] = [];
const on = (m: string, re: string, h: Handler) => R.push([m, new RegExp(`^${re.replace(/\{id\}/g, "(\\d+)").replace(/\{s\}/g, "([^/]+)")}/?$`), h]);
const findOr404 = <T,>(arr: T[], pred: (x: T) => boolean): T | null => arr.find(pred) ?? null;

// Auth & session
on("POST", "/api/login/", (c) => {
  const b = B(c); const u = String(b.username ?? "").trim().toLowerCase();
  if (![DEMO_OWNER_USERNAME, DEMO_OWNER_EMAIL].includes(u)) return bad("Unknown demo user", 400);
  if (b.password !== DEMO_OWNER_PASSWORD) return ok({ success: false, error: "Wrong password. The demo password is demo1234." }, 400);
  return ok({ success: true, user: { username: DEMO_OWNER_USERNAME, email: DEMO_OWNER_EMAIL }, access: DEMO_OWNER_TOKEN, refresh: DEMO_OWNER_TOKEN });
});
on("GET", "/api/auth/user/", () => ok({ authenticated: true, user: { username: DEMO_OWNER_USERNAME, email: DEMO_OWNER_EMAIL } }));
on("POST", "/api/auth/refresh/", () => ok({ access: DEMO_OWNER_TOKEN }));
on("POST", "/api/logout/", () => ok({ success: true }));
on("POST", "/api/demo/reset/", () => { resetDB(); return ok({ success: true }); });

// Subscription (demo is on a full plan)
on("GET", "/subscription/api/subscription/", () => ok({ plan: "premium", is_active: true, menu_item_limit: 1000, table_limit: 100 }));
on("GET", "/subscription/api/plans/", () => ok([]));
on("GET", "/subscription/api/current/", () => ok({ plan: "premium", status: "active", started_at: new Date(Date.now() - 30 * 864e5).toISOString(), renews_at: new Date(Date.now() + 335 * 864e5).toISOString(), days_remaining: 335 }));
on("GET", "/subscription/api/usage/", (c) => ok({ qr_codes: { used: c.db.tables.length, limit: 100 }, tables: { used: c.db.tables.length, limit: 100 }, storage: { used_mb: 4, limit_mb: 1024 }, menu_items: { used: c.db.items.length, limit: 1000 } }));
on("GET", "/subscription/api/invoices/", () => ok([]));

// Restaurant profile & settings
on("GET", "/menu/api/restaurant/", (c) => ok(c.db.restaurant));
const saveProfile: Handler = (c) => { Object.assign(c.db.restaurant, B(c), { id: DEMO_OWNER_RESTAURANT_ID }); return ok(c.db.restaurant); };
on("PUT", "/menu/api/restaurant/", saveProfile); on("POST", "/menu/api/restaurant/", saveProfile); on("PATCH", "/menu/api/restaurant/", saveProfile);
on("GET", "/menu/api/restaurant/location/", (c) => ok(c.db.location));
on("PUT", "/menu/api/restaurant/location/", (c) => {
  const b = B(c); const lat = Number(b.latitude), lng = Number(b.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return ok({ latitude: ["Pick a valid location on the map."] }, 400);
  c.db.location = { ...c.db.location, ...b, latitude: lat, longitude: lng }; return ok(c.db.location);
});
on("GET", "/menu/api/restaurant/delivery-zone/", (c) => ok(c.db.zone));
on("PUT", "/menu/api/restaurant/delivery-zone/", (c) => { c.db.zone = { ...c.db.zone, ...B(c) }; return ok(c.db.zone); });
on("GET", "/menu/api/restaurant/working-hours/", (c) => ok(c.db.hours));
on("PUT", "/menu/api/restaurant/working-hours/", (c) => { c.db.hours = B(c); return ok(c.db.hours); });
on("GET", "/menu/api/restaurant/settings/", (c) => ok(c.db.settings));
on("PUT", "/menu/api/restaurant/settings/", (c) => { c.db.settings = { ...c.db.settings, ...B(c) }; return ok(c.db.settings); });

// Menu
on("GET", "/menu/api/categories/", (c) => ok(c.db.categories));
on("POST", "/menu/api/categories/", (c) => {
  const name = String(B(c).name ?? "").trim(); if (!name) return ok({ name: ["This field is required."] }, 400);
  const cat = { id: nextId(c.db), name }; c.db.categories.push(cat); return ok(cat, 201);
});
on("PATCH", "/menu/api/categories/{id}/", (c) => { const x = findOr404(c.db.categories, (k) => k.id === +c.p[0]); if (!x) return bad("Not found", 404); Object.assign(x, B(c)); return ok(x); });
on("DELETE", "/menu/api/categories/{id}/", (c) => { c.db.categories = c.db.categories.filter((k) => k.id !== +c.p[0]); c.db.items = c.db.items.filter((i) => i.category !== +c.p[0]); return ok(null, 204); });
on("GET", "/menu/api/items/", (c) => ok(c.db.items.map((i) => itemOut(c.db, i))));
const itemFields = (b: Record<string, any>, prev?: DItem): Partial<DItem> => {
  const out: Partial<DItem> = {};
  if (b.name !== undefined) out.name = String(b.name);
  if (b.description !== undefined) out.description = String(b.description);
  if (b.category !== undefined) out.category = Number(b.category);
  if (b.is_veg !== undefined) out.is_veg = b.is_veg === true || b.is_veg === "true";
  if (b.is_available !== undefined) out.is_available = b.is_available === true || b.is_available === "true";
  if (b.is_paused !== undefined) out.is_available = !(b.is_paused === true || b.is_paused === "true");
  if (b.image !== undefined) out.image = b.image || null;
  if (b.price !== undefined || b.original_price !== undefined) {
    const n = normalizePricing({ price: b.price ?? prev?.price ?? 0, original_price: b.original_price !== undefined ? b.original_price : prev?.original_price });
    out.price = n.price; out.original_price = n.original_price;
  }
  if (Array.isArray(b.addons)) out.addons = b.addons;
  return out;
};
on("POST", "/menu/api/items/", (c) => {
  const f = itemFields(B(c));
  if (!f.name || !f.price || !c.db.categories.some((k) => k.id === f.category)) return ok({ detail: "Name, price and category are required." }, 400);
  const item: DItem = { id: nextId(c.db), name: f.name, price: f.price, original_price: f.original_price ?? null, description: f.description ?? "", category: f.category!, is_available: f.is_available ?? true, is_veg: f.is_veg ?? true, image: f.image ?? null, addons: f.addons ?? [] };
  c.db.items.push(item); return ok(itemOut(c.db, item), 201);
});
on("PATCH", "/menu/api/items/{id}/", (c) => { const x = findOr404(c.db.items, (i) => i.id === +c.p[0]); if (!x) return bad("Not found", 404); Object.assign(x, itemFields(B(c), x)); return ok(itemOut(c.db, x)); });
on("DELETE", "/menu/api/items/{id}/", (c) => { c.db.items = c.db.items.filter((i) => i.id !== +c.p[0]); c.db.recipes = c.db.recipes.filter((r) => r.food_item !== +c.p[0]); return ok(null, 204); });

// Tables & QR
on("GET", "/menu/api/tables/", (c) => ok(c.db.tables.map((t) => ({ ...t, branch_name: branchName(c.db, t.branch_id) }))));
on("POST", "/menu/api/tables/", (c) => {
  const n = String(B(c).table_number ?? "").trim(); if (!n) return ok({ table_number: ["Required"] }, 400);
  if (c.db.tables.some((t) => t.table_number === n)) return bad("A table with this number already exists.");
  const used = c.db.tables.map((t) => t.id - 990100);
  let k = 1; while (used.includes(k)) k++;
  const t = { id: 990100 + k, table_number: n, branch_id: branchParam(c) }; c.db.tables.push(t); return ok(t, 201);
});
on("DELETE", "/menu/api/tables/{id}/", (c) => { c.db.tables = c.db.tables.filter((t) => t.id !== +c.p[0]); return ok(null, 204); });
on("GET", "/menu/api/qr/table/{id}/", (c) => ok({ url: `${location.origin}/menu/${c.p[0]}` }));
on("GET", "/menu/api/qr/pickup/", () => ok({ url: `${location.origin}/pickup?restaurant=${DEMO_OWNER_RESTAURANT_ID}` }));
on("GET", "/menu/api/qr/delivery/", () => ok({ url: `${location.origin}/delivery?restaurant=${DEMO_OWNER_RESTAURANT_ID}` }));

// Orders & kitchen
on("GET", "/menu/api/orders/", (c) => ok([...c.db.orders].reverse().map((o) => orderOut(c.db, o))));
on("GET", "/menu/api/orders/{id}/", (c) => { const o = findOr404(c.db.orders, (x) => x.id === +c.p[0]); return o ? ok(orderOut(c.db, o)) : bad("Not found", 404); });
on("GET", "/menu/api/orders/{id}/public/", (c) => { const o = findOr404(c.db.orders, (x) => x.id === +c.p[0]); return o ? ok(orderOut(c.db, o)) : bad("Not found", 404); });
on("PATCH", "/menu/api/orders/{id}/", (c) => {
  const o = findOr404(c.db.orders, (x) => x.id === +c.p[0]); if (!o) return bad("Not found", 404);
  const s = B(c).status;
  if (s && s !== o.status) { const e = setOrderStatus(c.db, o, String(s)); if (e) return e; }
  return ok(orderOut(c.db, o));
});
on("DELETE", "/menu/api/orders/{id}/", (c) => {
  const o = findOr404(c.db.orders, (x) => x.id === +c.p[0]); if (!o) return ok(null, 204);
  if (db_held(c.db, o.id)) setOrderStatus(c.db, o, "cancelled");
  c.db.orders = c.db.orders.filter((x) => x.id !== o.id); return ok(null, 204);
});
const db_held = (db: OwnerDB, id: number) => db.reservations.some((r) => r.order_id === id && r.state === "reserved");
on("POST", "/menu/api/orders/", (c) => createOwnerOrder(c.db, B(c), emailFromCustomerToken(c.auth)));
on("GET", "/kds/orders/", (c) => ok(c.db.orders.filter((o) => !["completed", "cancelled"].includes(o.status) || Date.now() - Date.parse(o.updated_at) < 6 * 3600e3).map((o) => orderOut(c.db, o))));
on("PATCH", "/kds/orders/{id}/status/", (c) => { const o = c.db.orders.find((x) => x.id === +c.p[0]); return o ? ok(orderOut(c.db, o)) : bad("Not found", 404); });
on("PATCH", "/kds/orders/{id}/priority/", (c) => { const o = c.db.orders.find((x) => x.id === +c.p[0]); if (!o) return bad("Not found", 404); (o as any).kitchen_priority = B(c).kitchen_priority; return ok(orderOut(c.db, o)); });
on("POST", "/kds/orders/{id}/notes/", (c) => ok({ id: nextId(c.db), order: +c.p[0], ...B(c), created_at: nowIso() }, 201));
on("GET", "/kds/statistics/", (c) => ok({ active: c.db.orders.filter((o) => !["completed", "cancelled"].includes(o.status)).length }));
on("GET", "/menu/api/dashboard/widgets/", (c) => {
  const today = c.db.orders.filter((o) => new Date(o.created_at).toDateString() === new Date().toDateString());
  return ok({ todays_orders: today.length, live_orders: c.db.orders.filter((o) => !["completed", "cancelled"].includes(o.status)).length, kitchen_load: c.db.orders.filter((o) => ["confirmed", "preparing"].includes(o.status)).length, delivery_load: c.db.orders.filter((o) => o.order_type === "delivery" && !["completed", "cancelled"].includes(o.status)).length, pending_payments: c.db.orders.filter((o) => o.payment_status === "pending").length, todays_revenue: today.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total_price, 0) });
});
on("GET", "/menu/api/notifications/", () => ok([]));
on("POST", "/menu/api/notifications/read-all/", () => ok(null, 204));
on("GET", "/menu/api/notifications/preferences/", () => ok({ browser_enabled: true, email_enabled: false, whatsapp_enabled: false, push_enabled: false, events: {} }));
on("GET", "/menu/api/search/", () => ok([]));

// Inventory (per-branch stock)
on("GET", "/menu/api/inventory/ingredients/", (c) => { const b = branchParam(c); return ok(c.db.ingredients.map((i) => ingredientRow(c.db, i.id, b))); });
on("POST", "/menu/api/inventory/ingredients/", (c) => {
  const b = B(c); const name = String(b.name ?? "").trim(); const unit = String(b.unit ?? "").trim();
  const errors: Record<string, string[]> = {};
  if (!name) errors.name = ["Name is required."];
  if (!unit) errors.unit = ["Unit is required."];
  if (c.db.ingredients.some((i) => i.name.toLowerCase() === name.toLowerCase())) errors.name = ["An ingredient with this name already exists."];
  if (num(b.stock) < 0) errors.stock = ["Opening stock can't be negative."];
  if (Object.keys(errors).length) return ok(errors, 400);
  const branch = branchParam(c);
  const ing = { id: nextId(c.db), name, unit, low_stock_threshold: num(b.low_stock_threshold), unit_cost: num(b.unit_cost), sku: b.sku ? String(b.sku) : undefined, updated_at: nowIso() };
  c.db.ingredients.push(ing);
  for (const br of c.db.branches) c.db.stock[stockKey(ing.id, br.id)] = { on_hand: br.id === branch ? num(b.stock) : 0, reserved: 0 };
  if (num(b.stock) > 0) c.db.ledger.unshift({ id: nextId(c.db), ingredient_id: ing.id, branch_id: branch, delta: num(b.stock), kind: "opening", reason: "correction", note: "Opening stock", user: "demo", on_hand_after: num(b.stock), reserved_after: 0, created_at: nowIso() });
  return ok(ingredientRow(c.db, ing.id, branch), 201);
});
on("PATCH", "/menu/api/inventory/ingredients/{id}/", (c) => {
  const i = findOr404(c.db.ingredients, (x) => x.id === +c.p[0]); if (!i) return bad("Not found", 404);
  const b = B(c);
  if (b.name !== undefined) { const n = String(b.name).trim(); if (!n) return ok({ name: ["Name is required."] }, 400); i.name = n; }
  if (b.unit !== undefined) i.unit = String(b.unit);
  if (b.low_stock_threshold !== undefined) i.low_stock_threshold = num(b.low_stock_threshold);
  if (b.unit_cost !== undefined) i.unit_cost = num(b.unit_cost);
  if (b.sku !== undefined) i.sku = String(b.sku);
  i.updated_at = nowIso();
  // Stock is never edited directly — use adjust/purchase so history stays complete.
  return ok(ingredientRow(c.db, i.id, branchParam(c)));
});
on("DELETE", "/menu/api/inventory/ingredients/{id}/", (c) => {
  const id = +c.p[0];
  const used = c.db.recipes.filter((r) => r.lines.some((l) => l.inventory_item === id));
  if (used.length) return bad(`Used in ${used.length} recipe(s): ${used.map((r) => c.db.items.find((i) => i.id === r.food_item)?.name).join(", ")}. Remove it from those recipes first.`);
  if (c.db.reservations.some((r) => r.state === "reserved" && r.lines.some((l) => l.ingredient_id === id))) return bad("Stock is held for open orders.");
  c.db.ingredients = c.db.ingredients.filter((i) => i.id !== id); return ok(null, 204);
});
on("POST", "/menu/api/inventory/ingredients/{id}/adjust/", (c) => {
  const i = findOr404(c.db.ingredients, (x) => x.id === +c.p[0]); if (!i) return bad("Not found", 404);
  const b = B(c); const delta = num(b.delta, NaN); const branch = branchParam(c);
  if (!Number.isFinite(delta) || delta === 0) return ok({ delta: ["Enter a quantity other than zero."] }, 400);
  if (["waste", "correction", "other"].includes(b.reason) && b.reason !== "correction" && !String(b.note ?? "").trim() && b.reason === "other") return ok({ note: ["Add a note for 'other' adjustments."] }, 400);
  const cur = level(c.db.stock, i.id, branch);
  const next = Math.round((cur.on_hand + delta) * 1000) / 1000;
  if (next < 0) return bad(`Only ${cur.on_hand} ${i.unit} on hand at ${branchName(c.db, branch)} — can't remove ${-delta}.`);
  if (next < cur.reserved) return bad(`${cur.reserved} ${i.unit} is held for open orders. You can remove at most ${Math.round((cur.on_hand - cur.reserved) * 1000) / 1000} ${i.unit}.`);
  c.db.stock[stockKey(i.id, branch)] = { on_hand: next, reserved: cur.reserved };
  c.db.ledger.unshift({ id: nextId(c.db), ingredient_id: i.id, branch_id: branch, delta, kind: "adjustment", reason: b.reason ?? "correction", note: b.note, user: "demo owner", on_hand_after: next, reserved_after: cur.reserved, created_at: nowIso() });
  return ok(ingredientRow(c.db, i.id, branch));
});
on("POST", "/menu/api/inventory/ingredients/{id}/purchase/", (c) => {
  const i = findOr404(c.db.ingredients, (x) => x.id === +c.p[0]); if (!i) return bad("Not found", 404);
  const b = B(c); const qty = num(b.quantity, NaN); const cost = num(b.unit_cost, NaN); const branch = branchParam(c);
  const errors: Record<string, string[]> = {};
  if (!(qty > 0)) errors.quantity = ["Quantity must be more than zero."];
  if (!(cost >= 0)) errors.unit_cost = ["Enter the cost per unit."];
  if (Object.keys(errors).length) return ok(errors, 400);
  const cur = level(c.db.stock, i.id, branch);
  const next = Math.round((cur.on_hand + qty) * 1000) / 1000;
  c.db.stock[stockKey(i.id, branch)] = { on_hand: next, reserved: cur.reserved };
  i.unit_cost = cost; i.updated_at = nowIso();
  const rec = { id: nextId(c.db), ingredient_id: i.id, branch_id: branch, quantity: qty, unit_cost: cost, total_cost: Math.round(qty * cost * 100) / 100, supplier: b.supplier || undefined, invoice_no: b.invoice_no || undefined, purchased_at: b.purchased_at ? new Date(b.purchased_at).toISOString() : nowIso() };
  c.db.purchases.unshift(rec);
  c.db.ledger.unshift({ id: nextId(c.db), ingredient_id: i.id, branch_id: branch, delta: qty, kind: "purchase", reason: "restock", note: [b.supplier, b.invoice_no && `Inv ${b.invoice_no}`].filter(Boolean).join(" · ") || "Purchase", user: "demo owner", on_hand_after: next, reserved_after: cur.reserved, created_at: nowIso() });
  return ok({ ...rec, ingredient_name: i.name, branch_name: branchName(c.db, branch) }, 201);
});
on("GET", "/menu/api/inventory/history/", (c) => {
  const ing = c.query.get("ingredient_id"); const branch = c.query.get("branch"); const kind = c.query.get("kind");
  return ok(c.db.ledger.filter((e) => (!ing || e.ingredient_id === +ing) && (!branch || e.branch_id === +branch) && (!kind || e.kind === kind)).slice(0, 300).map((e) => ledgerRow(c.db, e)));
});
on("GET", "/menu/api/inventory/purchases/", (c) => {
  const ing = c.query.get("ingredient_id"); const branch = c.query.get("branch");
  return ok(c.db.purchases.filter((p) => (!ing || p.ingredient_id === +ing) && (!branch || p.branch_id === +branch)).map((p) => ({ ...p, ingredient_name: c.db.ingredients.find((i) => i.id === p.ingredient_id)?.name ?? "Deleted", branch_name: branchName(c.db, p.branch_id) })));
});
on("GET", "/menu/api/inventory/reservations/", (c) => ok(c.db.reservations.filter((r) => r.state === "reserved").map((r) => {
  const o = c.db.orders.find((x) => x.id === r.order_id);
  return { ...r, order_number: o?.order_number, order_status: o?.status, branch_name: branchName(c.db, r.branch_id), lines: r.lines.map((l) => ({ ...l, ingredient_name: c.db.ingredients.find((i) => i.id === l.ingredient_id)?.name, unit: c.db.ingredients.find((i) => i.id === l.ingredient_id)?.unit })) };
})));

// Recipes
const recipeOut = (db: OwnerDB, r: OwnerDB["recipes"][number], branch: number) => ({
  ...r, food_item_name: db.items.find((i) => i.id === r.food_item)?.name ?? "Deleted item",
  lines: r.lines.map((l) => ({ ...l, inventory_item_name: db.ingredients.find((i) => i.id === l.inventory_item)?.name ?? "Deleted ingredient" })),
  cost_per_portion: Math.round(r.lines.reduce((s, l) => s + l.quantity * (db.ingredients.find((i) => i.id === l.inventory_item)?.unit_cost ?? 0), 0) * 100) / 100,
  portions_available: Number.isFinite(portionsAvailable(db.stock, branch, r)) ? portionsAvailable(db.stock, branch, r) : null,
});
on("GET", "/api/recipes/", (c) => { const b = branchParam(c); return ok(c.db.recipes.map((r) => recipeOut(c.db, r, b))); });
on("PUT", "/api/recipes/{id}/", (c) => {
  const fid = +c.p[0]; if (!c.db.items.some((i) => i.id === fid)) return bad("Menu item not found", 404);
  const lines = (B(c).lines ?? []) as { inventory_item: number; quantity: number; unit?: string }[];
  if (!lines.length) return ok({ lines: ["Add at least one ingredient."] }, 400);
  const seen = new Set<number>();
  for (const l of lines) {
    const ing = c.db.ingredients.find((i) => i.id === Number(l.inventory_item));
    if (!ing) return ok({ lines: ["Pick an ingredient for every line."] }, 400);
    if (seen.has(ing.id)) return ok({ lines: [`${ing.name} is listed twice.`] }, 400);
    seen.add(ing.id);
    if (!(Number(l.quantity) > 0)) return ok({ lines: [`Enter a quantity for ${ing.name}.`] }, 400);
  }
  if (c.db.reservations.some((r) => r.state === "reserved" && c.db.orders.find((o) => o.id === r.order_id)?.order_items.some((i) => i.food_item === fid)))
    { /* open orders keep the quantities they reserved; the new recipe applies to new confirmations */ }
  const clean = lines.map((l) => { const ing = c.db.ingredients.find((i) => i.id === Number(l.inventory_item))!; return { inventory_item: ing.id, quantity: Number(l.quantity), unit: ing.unit }; });
  let r = c.db.recipes.find((x) => x.food_item === fid);
  if (r) { r.lines = clean; r.version += 1; r.updated_at = nowIso(); } else { r = { id: nextId(c.db), food_item: fid, lines: clean, version: 1, updated_at: nowIso() }; c.db.recipes.push(r); }
  return ok(recipeOut(c.db, r, branchParam(c)));
});
on("DELETE", "/api/recipes/{id}/", (c) => { c.db.recipes = c.db.recipes.filter((r) => r.food_item !== +c.p[0]); return ok(null, 204); });

// Branches
const branchOut = (db: OwnerDB, b: OwnerDB["branches"][number]) => ({ ...b, tables: db.tables.filter((t) => t.branch_id === b.id).length, payment: accountFor(db, b.id) });
on("GET", "/api/branches/", (c) => ok(c.db.branches.map((b) => branchOut(c.db, b))));
on("POST", "/api/branches/", (c) => {
  const b = B(c); const name = String(b.name ?? "").trim();
  if (!name) return ok({ name: ["Branch name is required."] }, 400);
  if (c.db.branches.some((x) => x.name.toLowerCase() === name.toLowerCase())) return ok({ name: ["A branch with this name already exists."] }, 400);
  const br = { id: nextId(c.db), name, city: b.city || "", address: b.address || "", phone: b.phone || "", is_active: b.is_active !== false, is_main: false, created_at: nowIso() };
  c.db.branches.push(br);
  for (const i of c.db.ingredients) c.db.stock[stockKey(i.id, br.id)] = { on_hand: 0, reserved: 0 };
  c.db.accounts.push({ branch_id: br.id, mode: "inherit", razorpay_key_id: "", key_secret: "", verified: false, verified_at: null, merchant_name: null, environment: "test" });
  return ok(branchOut(c.db, br), 201);
});
on("PATCH", "/api/branches/{id}/", (c) => {
  const br = findOr404(c.db.branches, (x) => x.id === +c.p[0]); if (!br) return bad("Not found", 404);
  const b = B(c);
  if (b.is_active === false && br.is_main) return bad("The main branch can't be switched off.");
  if (b.is_main === true) c.db.branches.forEach((x) => (x.is_main = x.id === br.id));
  Object.assign(br, { ...b, is_main: b.is_main === true ? true : br.is_main }); return ok(branchOut(c.db, br));
});
on("DELETE", "/api/branches/{id}/", (c) => {
  const br = findOr404(c.db.branches, (x) => x.id === +c.p[0]); if (!br) return ok(null, 204);
  if (br.is_main) return bad("The main branch can't be deleted.");
  if (c.db.orders.some((o) => o.branch_id === br.id && !["completed", "cancelled"].includes(o.status))) return bad("This branch has open orders.");
  c.db.branches = c.db.branches.filter((x) => x.id !== br.id); return ok(null, 204);
});
on("GET", "/api/branches/{id}/menu-overrides/", (c) => ok(c.db.overrides.filter((o) => o.branch === +c.p[0])));
on("PUT", "/api/branches/{id}/menu-overrides/", (c) => {
  const branch = +c.p[0]; const b = B(c); const fid = Number(b.food_item);
  if (!c.db.items.some((i) => i.id === fid)) return bad("Menu item not found", 404);
  const price = b.price === null || b.price === "" || b.price === undefined ? null : Number(b.price);
  if (price !== null && !(price > 0)) return ok({ price: ["Price must be more than zero."] }, 400);
  c.db.overrides = c.db.overrides.filter((o) => !(o.branch === branch && o.food_item === fid));
  if (b.is_available === false || price !== null) c.db.overrides.push({ food_item: fid, branch, is_available: b.is_available === false ? false : null, price });
  return ok(c.db.overrides.filter((o) => o.branch === branch));
});
on("GET", "/api/branches/{id}/category-overrides/", (c) => ok(c.db.categoryOverrides.filter((o) => o.branch === +c.p[0])));
on("PUT", "/api/branches/{id}/category-overrides/", (c) => {
  const branch = +c.p[0]; const b = B(c); const cat = Number(b.category);
  c.db.categoryOverrides = c.db.categoryOverrides.filter((o) => !(o.branch === branch && o.category === cat));
  if (b.is_available === false) c.db.categoryOverrides.push({ category: cat, branch, is_available: false });
  return ok(c.db.categoryOverrides.filter((o) => o.branch === branch));
});

// Payments: parent account
const paymentOut = (db: OwnerDB) => { const { key_secret, ...rest } = db.payment as Record<string, unknown>; return { ...rest, has_key_secret: !!key_secret }; };
on("GET", "/payments/api/payment-settings/", (c) => ok(paymentOut(c.db)));
on("POST", "/payments/api/payment-settings/", (c) => {
  const b = B(c);
  if (b.razorpay_key_id !== undefined && b.razorpay_key_id !== c.db.payment.razorpay_key_id) Object.assign(c.db.payment, { verified: false, verified_at: null, merchant_name: null });
  if (b.razorpay_key_secret) c.db.payment.key_secret = b.razorpay_key_secret;
  const { razorpay_key_secret: _s, webhook_secret, ...rest } = b; void _s;
  Object.assign(c.db.payment, rest, webhook_secret ? { has_webhook_secret: true } : {}, { updated_at: nowIso() });
  return ok(paymentOut(c.db));
});
const keyFormat = (k: string, env: string) => new RegExp(`^rzp_${env === "live" ? "live" : "test"}_[A-Za-z0-9]{6,}$`).test(k);
on("POST", "/payments/api/payment-settings/verify/", (c) => {
  const p = c.db.payment; const k = String(p.razorpay_key_id ?? "");
  if (!keyFormat(k, String(p.environment)) || String(p.key_secret ?? "").length < 8) return ok({ verified: false, message: `Key ID must look like rzp_${p.environment === "live" ? "live" : "test"}_XXXXXX and the secret must be saved. (Demo check — Razorpay is not contacted.)` }, 400);
  Object.assign(p, { verified: true, verified_at: nowIso(), merchant_name: p.merchant_name || `${c.db.restaurant.name} (demo merchant)` });
  return ok({ success: true, verified: true, merchant_name: p.merchant_name, merchant_email: p.merchant_email, message: "Demo check passed (format only)." });
});
on("GET", "/api/payment-settings/incentive/", (c) => ok(c.db.incentive));
on("PUT", "/api/payment-settings/incentive/", (c) => { c.db.incentive = B(c); return ok(c.db.incentive); });

// Payments: branch accounts, routing, reconciliation
const accountOut = (db: OwnerDB, a: OwnerDB["accounts"][number]) => {
  const eff = accountFor(db, a.branch_id);
  return { branch_id: a.branch_id, branch_name: branchName(db, a.branch_id), mode: a.mode, razorpay_key_id: a.razorpay_key_id, has_key_secret: !!a.key_secret, verified: a.verified, verified_at: a.verified_at, merchant_name: a.merchant_name, environment: a.environment, routes_to: eff };
};
on("GET", "/api/branches/payment-accounts/", (c) => ok(c.db.accounts.filter((a) => c.db.branches.some((b) => b.id === a.branch_id)).map((a) => accountOut(c.db, a))));
on("PUT", "/api/branches/{id}/payment-account/", (c) => {
  const a = findOr404(c.db.accounts, (x) => x.branch_id === +c.p[0]); if (!a) return bad("Branch not found", 404);
  const b = B(c);
  if (b.mode === "inherit") { a.mode = "inherit"; return ok(accountOut(c.db, a)); }
  const key = String(b.razorpay_key_id ?? a.razorpay_key_id).trim();
  if (!key) return ok({ razorpay_key_id: ["Enter the branch's Razorpay Key ID."] }, 400);
  if (key !== a.razorpay_key_id || b.razorpay_key_secret) Object.assign(a, { verified: false, verified_at: null, merchant_name: null });
  a.mode = "own"; a.razorpay_key_id = key; a.environment = b.environment === "live" ? "live" : "test";
  if (b.razorpay_key_secret) a.key_secret = String(b.razorpay_key_secret);
  if (!a.key_secret) return ok({ razorpay_key_secret: ["Enter the Key Secret."] }, 400);
  return ok(accountOut(c.db, a));
});
on("POST", "/api/branches/{id}/payment-account/verify/", (c) => {
  const a = findOr404(c.db.accounts, (x) => x.branch_id === +c.p[0]); if (!a) return bad("Branch not found", 404);
  if (a.mode !== "own") return bad("This branch uses the parent account — nothing to verify.");
  if (!keyFormat(a.razorpay_key_id, a.environment) || a.key_secret.length < 8) return ok({ verified: false, message: `Key ID must look like rzp_${a.environment}_XXXXXX and the secret must be at least 8 characters. (Demo check — Razorpay is not contacted.)` }, 400);
  Object.assign(a, { verified: true, verified_at: nowIso(), merchant_name: `${branchName(c.db, a.branch_id)} (demo merchant)` });
  return ok({ verified: true, ...accountOut(c.db, a), message: "Demo check passed (format only)." });
});
on("GET", "/api/payments/reconciliation/", (c) => {
  const branch = c.query.get("branch");
  const rows = c.db.orders.filter((o) => o.payment_method === "online" && o.status !== "cancelled" && (!branch || o.branch_id === +branch)).map((o) => ({
    order_id: o.id, order_number: o.order_number, branch_id: o.branch_id, branch_name: branchName(c.db, o.branch_id), amount: o.total_price,
    account: o.payment_account, expected_account: accountFor(c.db, o.branch_id).key_id, razorpay_payment_id: o.razorpay_payment_id, settlement_status: o.settlement_status, created_at: o.created_at,
  }));
  const byAccount = new Map<string, { account: string; amount: number; count: number }>();
  rows.forEach((r) => { const x = byAccount.get(r.account) ?? { account: r.account, amount: 0, count: 0 }; x.amount += r.amount; x.count += 1; byAccount.set(r.account, x); });
  return ok({ rows, summary: { total: rows.reduce((s, r) => s + r.amount, 0), settled: rows.filter((r) => r.settlement_status === "settled").length, pending: rows.filter((r) => r.settlement_status === "pending").length, mismatch: rows.filter((r) => r.settlement_status === "mismatch").length, by_account: [...byAccount.values()] } });
});
on("POST", "/api/payments/reconciliation/run/", (c) => {
  // Demo settlement: payments older than 1 minute settle; anything paid into the wrong account is flagged.
  let changed = 0;
  c.db.orders.filter((o) => o.payment_method === "online" && o.settlement_status === "pending").forEach((o) => {
    if (Date.now() - Date.parse(o.created_at) < 60_000) return;
    o.settlement_status = o.payment_account === accountFor(c.db, o.branch_id).key_id ? "settled" : "mismatch"; changed++;
  });
  return ok({ updated: changed });
});
on("POST", "/api/payments/reconciliation/{id}/resolve/", (c) => { const o = c.db.orders.find((x) => x.id === +c.p[0]); if (!o) return bad("Not found", 404); o.settlement_status = "settled"; return ok({ success: true }); });
on("GET", "/payments/payments/history/", (c) => {
  const payments = c.db.orders.filter((o) => o.payment_status === "paid").map((o) => ({ id: o.id, order: o.id, transaction_id: o.razorpay_payment_id ?? `cash-${o.id}`, amount: o.total_price, currency: "INR", status: "captured", gateway: o.payment_method === "online" ? "razorpay" : "cash", method: o.payment_method, customer_name: o.customer_name, created_at: o.created_at, razorpay_payment_id: o.razorpay_payment_id, branch_name: branchName(c.db, o.branch_id), account: o.payment_account }));
  return ok({ success: true, count: payments.length, payments });
});
on("GET", "/payments/payments/{id}/", (c) => {
  const o = c.db.orders.find((x) => x.id === +c.p[0]); if (!o) return bad("Not found", 404);
  return ok({ payment: { id: o.id, order: o.id, transaction_id: o.razorpay_payment_id, amount: o.total_price, currency: "INR", status: "captured", gateway: "razorpay", method: o.payment_method, customer_name: o.customer_name, created_at: o.created_at }, refunds: [], receipt: null, audit_logs: [] });
});

// Coupons & offers
on("GET", "/api/coupons/", (c) => ok({ coupons: c.db.coupons.map(couponOut) }));
const couponFields = (b: Record<string, any>): Partial<DCoupon> => {
  const out: Partial<DCoupon> = {};
  for (const k of ["code", "description", "discount_type", "valid_from", "valid_until", "applicable_days", "is_active", "show_on_menu", "audience"] as const) if (b[k] !== undefined) (out as any)[k] = b[k];
  if (b.code !== undefined) out.code = String(b.code).trim().toUpperCase();
  for (const k of ["value", "minimum_order_amount"] as const) if (b[k] !== undefined) out[k] = num(b[k]);
  for (const k of ["maximum_discount", "usage_limit", "per_user_limit"] as const) if (b[k] !== undefined) out[k] = b[k] === null || b[k] === "" ? null : num(b[k]);
  if (Array.isArray(b.customer_emails)) out.customer_emails = b.customer_emails.map((e: string) => String(e).trim().toLowerCase()).filter(Boolean);
  return out;
};
const couponErrors = (db: OwnerDB, c: Partial<DCoupon>, id?: number) => {
  const e: Record<string, string[]> = {};
  if (!c.code || !/^[A-Z0-9_-]{3,20}$/.test(c.code)) e.code = ["Use 3–20 letters or numbers."];
  else if (db.coupons.some((x) => x.code === c.code && x.id !== id)) e.code = ["This code already exists."];
  if (c.discount_type === "percent" && !((c.value ?? 0) > 0 && (c.value ?? 0) <= 100)) e.value = ["Percent must be between 1 and 100."];
  if (c.discount_type === "fixed" && !((c.value ?? 0) > 0)) e.value = ["Enter an amount."];
  if (c.audience === "selected" && !(c.customer_emails ?? []).length) e.customer_emails = ["Pick at least one customer."];
  if (c.valid_from && c.valid_until && Date.parse(c.valid_until) <= Date.parse(c.valid_from)) e.valid_until = ["End must be after start."];
  return Object.keys(e).length ? e : null;
};
on("POST", "/api/coupons/", (c) => {
  const f = { show_on_menu: true, audience: "everyone" as const, customer_emails: [], is_active: true, applicable_days: [0, 1, 2, 3, 4, 5, 6], minimum_order_amount: 0, maximum_discount: null, usage_limit: null, per_user_limit: null, valid_from: null, valid_until: null, description: "", ...couponFields(B(c)) };
  const e = couponErrors(c.db, f); if (e) return ok(e, 400);
  const coupon = { ...f, id: nextId(c.db), used_count: 0 } as DCoupon; c.db.coupons.push(coupon); return ok({ coupon }, 201);
});
on("PATCH", "/api/coupons/{id}/", (c) => {
  const x = findOr404(c.db.coupons, (k) => k.id === +c.p[0]); if (!x) return bad("Not found", 404);
  const merged = { ...x, ...couponFields(B(c)) }; const e = couponErrors(c.db, merged, x.id); if (e) return ok(e, 400);
  Object.assign(x, merged); return ok({ coupon: x });
});
on("DELETE", "/api/coupons/{id}/", (c) => { const x = c.db.coupons.find((k) => k.id === +c.p[0]); if (x) x.is_active = false; return ok(null, 204); });
on("POST", `/api/restaurants/${DEMO_OWNER_RESTAURANT_ID}/coupons/validate/`, (c) => {
  const b = B(c); const v = validateCoupon(c.db, String(b.code ?? ""), num(b.order_amount), c.email, b.items ?? []);
  return "error" in v ? bad(v.error!) : ok({ valid: true, discount_amount: v.discount, code: v.coupon.code });
});
on("GET", `/api/public/restaurants/${DEMO_OWNER_RESTAURANT_ID}/offers/`, (c) => ok(visibleOffers(c.db, c.email)));

// Reviews (owner)
on("GET", "/api/reviews/", (c) => { const r = c.db.reviews as { rating: number }[]; return ok({ reviews: c.db.reviews, average_rating: r.length ? r.reduce((s, x) => s + x.rating, 0) / r.length : 0, total_reviews: r.length }); });
on("PATCH", "/api/reviews/{id}/", (c) => { const r = c.db.reviews.find((x) => x.id === +c.p[0]); if (!r) return bad("Not found", 404); Object.assign(r, B(c)); return ok({ review: r }); });

// Marketing
const customerOut = (x: OwnerDB["customers"][number]) => { const { unsubscribe_token: _t, ...rest } = x; void _t; return { ...rest, can_email: x.marketing_opt_in && !x.unsubscribed_at }; };
const audienceOf = (db: OwnerDB, audience: string, emails: string[] = []) => {
  const pool = audience === "selected" ? db.customers.filter((x) => emails.map((e) => e.toLowerCase()).includes(x.email.toLowerCase()))
    : audience === "recent" ? db.customers.filter((x) => x.last_order_at && Date.now() - Date.parse(x.last_order_at) < 30 * 864e5) : db.customers;
  const ok_ = pool.filter((x) => x.marketing_opt_in && !x.unsubscribed_at);
  return { recipients: ok_.map((x) => x.email), skipped: pool.length - ok_.length, skipped_reasons: pool.filter((x) => !ok_.includes(x)).map((x) => ({ email: x.email, reason: x.unsubscribed_at ? "unsubscribed" : "no consent" })) };
};
on("GET", "/api/marketing/customers/", (c) => ok(c.db.customers.map(customerOut)));
on("POST", "/api/marketing/campaigns/preview/", (c) => ok(audienceOf(c.db, String(B(c).audience ?? "all_opted_in"), B(c).customer_emails)));
on("GET", "/api/marketing/campaigns/", (c) => ok([...c.db.campaigns].reverse()));
const campaignErrors = (b: Record<string, any>) => {
  const e: Record<string, string[]> = {};
  if (!String(b.name ?? "").trim()) e.name = ["Give the campaign a name."];
  if (!String(b.subject ?? "").trim()) e.subject = ["Subject is required."];
  if (String(b.body ?? "").trim().length < 10) e.body = ["Write at least a short message."];
  if (b.audience === "selected" && !(b.customer_emails ?? []).length) e.customer_emails = ["Pick at least one customer."];
  return Object.keys(e).length ? e : null;
};
on("POST", "/api/marketing/campaigns/", (c) => {
  const b = B(c); const e = campaignErrors(b); if (e) return ok(e, 400);
  const cam = { id: nextId(c.db), name: b.name, subject: b.subject, body: b.body, audience: b.audience ?? "all_opted_in", customer_emails: b.customer_emails ?? [], coupon_id: b.coupon_id ?? null, status: "draft" as const, sent_at: null, recipients: [], skipped: 0, created_at: nowIso() };
  c.db.campaigns.push(cam); return ok(cam, 201);
});
on("PATCH", "/api/marketing/campaigns/{id}/", (c) => {
  const cam = c.db.campaigns.find((x) => x.id === +c.p[0]); if (!cam) return bad("Not found", 404);
  if (cam.status === "sent") return bad("Sent campaigns can't be edited.");
  const merged = { ...cam, ...B(c) }; const e = campaignErrors(merged); if (e) return ok(e, 400);
  Object.assign(cam, merged); return ok(cam);
});
on("DELETE", "/api/marketing/campaigns/{id}/", (c) => { c.db.campaigns = c.db.campaigns.filter((x) => x.id !== +c.p[0]); return ok(null, 204); });
on("POST", "/api/marketing/campaigns/{id}/send/", (c) => {
  const cam = c.db.campaigns.find((x) => x.id === +c.p[0]); if (!cam) return bad("Not found", 404);
  if (cam.status === "sent") return bad("Already sent.");
  const a = audienceOf(c.db, cam.audience, cam.customer_emails);
  if (!a.recipients.length) return bad("No one in this audience has agreed to marketing emails.");
  if (cam.coupon_id) { const cp = c.db.coupons.find((x) => x.id === cam.coupon_id); if (cp && cp.audience === "selected") cp.customer_emails = Array.from(new Set([...cp.customer_emails, ...a.recipients])); }
  Object.assign(cam, { status: "sent", sent_at: nowIso(), recipients: a.recipients, skipped: a.skipped });
  return ok({ ...cam, demo_note: "Demo: no real emails were sent." });
});
on("GET", "/api/marketing/unsubscribe/{s}/", (c) => { const x = c.db.customers.find((k) => k.unsubscribe_token === c.p[0]); return x ? ok({ email: x.email, restaurant: c.db.restaurant.name, unsubscribed: !!x.unsubscribed_at }) : bad("This unsubscribe link isn't valid.", 404); });
on("POST", "/api/marketing/unsubscribe/{s}/", (c) => { const x = c.db.customers.find((k) => k.unsubscribe_token === c.p[0]); if (!x) return bad("This unsubscribe link isn't valid.", 404); x.unsubscribed_at = nowIso(); x.marketing_opt_in = false; return ok({ email: x.email, unsubscribed: true }); });
on("GET", "/api/marketing/unsubscribe-link/{s}/", (c) => { const x = c.db.customers.find((k) => k.email.toLowerCase() === decodeURIComponent(c.p[0]).toLowerCase()); return x ? ok({ url: `${location.origin}/unsubscribe/${x.unsubscribe_token}` }) : bad("Not found", 404); });
on("POST", "/api/marketing/consent/", (c) => {
  // Called when a diner changes the marketing switch on their profile.
  const b = B(c); const email = c.email ?? String(b.email ?? ""); if (!email) return bad("Sign in first.", 401);
  let x = c.db.customers.find((k) => k.email.toLowerCase() === email.toLowerCase());
  if (!x) { x = { id: nextId(c.db), name: b.name ?? email.split("@")[0], email, phone: "", marketing_opt_in: false, unsubscribed_at: null, orders: 0, spend: 0, last_order_at: null, unsubscribe_token: `u-${nextId(c.db)}` }; c.db.customers.push(x); }
  x.marketing_opt_in = !!b.marketing_opt_in; x.unsubscribed_at = b.marketing_opt_in ? null : x.unsubscribed_at ?? nowIso();
  return ok(customerOut(x));
});

// Staff
const staffOut = (s: OwnerDB["staff"][number]) => ({ ...s, full_name: `${s.first_name} ${s.last_name}`.trim(), name: `${s.first_name} ${s.last_name}`.trim(), profile_photo: s.photo });
const staffFields = (b: Record<string, any>) => {
  const out: Record<string, unknown> = {};
  for (const k of ["first_name", "last_name", "employee_id", "phone", "country_code", "email", "designation", "role"]) if (b[k] !== undefined) out[k] = String(b[k]);
  if (b.is_active !== undefined) out.is_active = b.is_active === true || b.is_active === "true";
  if (b.photo !== undefined) out.photo = b.photo || null;
  if (b.profile_photo !== undefined) out.photo = b.profile_photo || null;
  return out;
};
on("GET", "/api/staff/", (c) => ok(c.db.staff.map(staffOut)));
on("GET", "/api/staff/me/", () => ok({ id: 1, name: "Demo owner", role: "owner", restaurant_id: DEMO_OWNER_RESTAURANT_ID }));
on("POST", "/api/staff/create/", (c) => {
  const f = staffFields(B(c)) as Partial<OwnerDB["staff"][number]>;
  if (!f.first_name?.trim()) return ok({ first_name: ["First name is required."] }, 400);
  if (f.photo && String(f.photo).length > 2_800_000) return ok({ photo: ["Photo must be under 2 MB."] }, 400);
  const s = { id: nextId(c.db), first_name: "", last_name: "", employee_id: `EMP${String(c.db.staff.length + 1).padStart(3, "0")}`, phone: "", country_code: "+91", email: "", designation: "", role: "waiter", is_active: true, shift_status: "off_shift", photo: null, created_at: nowIso(), ...f } as OwnerDB["staff"][number];
  c.db.staff.push(s); return ok(staffOut(s), 201);
});
on("PATCH", "/api/staff/{id}/update/", (c) => { const s = c.db.staff.find((x) => x.id === +c.p[0]); if (!s) return bad("Not found", 404); Object.assign(s, staffFields(B(c))); return ok(staffOut(s)); });
on("DELETE", "/api/staff/{id}/delete/", (c) => { c.db.staff = c.db.staff.filter((x) => x.id !== +c.p[0]); return ok({ success: true }); });
on("PATCH", "/api/staff/{id}/shift/", (c) => { const s = c.db.staff.find((x) => x.id === +c.p[0]); if (!s) return bad("Not found", 404); s.shift_status = { clock_in: "on_shift", clock_out: "off_shift", start_break: "on_break", end_break: "on_shift" }[String(B(c).action)] ?? s.shift_status; return ok(staffOut(s)); });
on("PATCH", "/api/staff/{id}/role/", (c) => { const s = c.db.staff.find((x) => x.id === +c.p[0]); if (!s) return bad("Not found", 404); s.role = String(B(c).role); return ok(staffOut(s)); });
on("GET", "/staff/attendance/", () => ok([]));
on("GET", "/staff/breaks/", () => ok([]));

// Delivery partners & assignment
const partnerOut = (p: OwnerDB["partners"][number], db: OwnerDB) => ({ ...p, full_name: `${p.first_name} ${p.last_name}`.trim(), active_orders: db.orders.filter((o) => o.delivery_partner === p.id && !["completed", "cancelled"].includes(o.status)).map((o) => o.order_number) });
const partnerFields = (b: Record<string, any>) => {
  const out: Record<string, unknown> = {};
  for (const k of ["first_name", "last_name", "phone", "email", "vehicle_type", "vehicle_number"]) if (b[k] !== undefined) out[k] = String(b[k]);
  if (b.profile_photo !== undefined) out.profile_photo = b.profile_photo || null;
  return out;
};
on("GET", "/api/delivery-partners/", (c) => ok({ success: true, delivery_partners: c.db.partners.map((p) => partnerOut(p, c.db)) }));
on("GET", "/api/delivery-partners/{id}/", (c) => { const p = c.db.partners.find((x) => x.id === +c.p[0]); return p ? ok({ delivery_partner: partnerOut(p, c.db) }) : bad("Not found", 404); });
on("POST", "/api/delivery-partners/", (c) => {
  const f = partnerFields(B(c)) as Partial<OwnerDB["partners"][number]>;
  const e: Record<string, string[]> = {};
  if (!f.first_name?.trim()) e.first_name = ["First name is required."];
  if (!/^\+?[\d\s-]{8,15}$/.test(f.phone ?? "")) e.phone = ["Enter a valid phone number."];
  else if (c.db.partners.some((p) => p.phone.replace(/\D/g, "") === (f.phone ?? "").replace(/\D/g, ""))) e.phone = ["A partner with this phone already exists."];
  if (Object.keys(e).length) return ok(e, 400);
  const p = { id: nextId(c.db), first_name: "", last_name: "", phone: "", email: "", vehicle_type: "bike", vehicle_number: "", is_active: true, is_available: true, latitude: null, longitude: null, last_location_update: null, profile_photo: null, ...f } as OwnerDB["partners"][number];
  c.db.partners.push(p); return ok({ success: true, delivery_partner: partnerOut(p, c.db) }, 201);
});
on("PATCH", "/api/delivery-partners/{id}/", (c) => { const p = c.db.partners.find((x) => x.id === +c.p[0]); if (!p) return bad("Not found", 404); Object.assign(p, partnerFields(B(c))); return ok({ delivery_partner: partnerOut(p, c.db) }); });
on("DELETE", "/api/delivery-partners/{id}/", (c) => {
  if (c.db.orders.some((o) => o.delivery_partner === +c.p[0] && !["completed", "cancelled"].includes(o.status))) return bad("This partner has an active delivery. Reassign it first.");
  c.db.partners = c.db.partners.filter((x) => x.id !== +c.p[0]); return ok(null, 204);
});
on("POST", "/api/delivery-partners/{id}/availability/", (c) => { const p = c.db.partners.find((x) => x.id === +c.p[0]); if (!p) return bad("Not found", 404); p.is_available = !!B(c).is_available; return ok({ success: true }); });
on("POST", "/api/delivery-partners/{id}/location/", (c) => { const p = c.db.partners.find((x) => x.id === +c.p[0]); if (!p) return bad("Not found", 404); Object.assign(p, { latitude: num(B(c).latitude), longitude: num(B(c).longitude), last_location_update: nowIso() }); return ok({ success: true }); });
on("POST", "/api/orders/{id}/assign-partner/", (c) => {
  const o = c.db.orders.find((x) => x.id === +c.p[0]); if (!o) return bad("Order not found", 404);
  const p = c.db.partners.find((x) => x.id === Number(B(c).delivery_partner)); if (!p) return bad("Delivery partner not found", 404);
  if (o.order_type !== "delivery") return bad("Only delivery orders can have a delivery partner.");
  if (["completed", "cancelled"].includes(o.status)) return bad(`This order is already ${o.status}.`);
  if (o.delivery_partner) return bad("This order already has a partner. Remove the assignment first.");
  if (!p.is_active || !p.is_available) return bad(`${p.first_name} isn't available right now.`);
  o.delivery_partner = p.id; o.assigned_at = nowIso(); p.is_available = false;
  syncDemoDispatch(o);
  return ok({ success: true, order: orderOut(c.db, o) });
});
on("POST", "/api/orders/{id}/unassign-partner/", (c) => {
  const o = c.db.orders.find((x) => x.id === +c.p[0]); if (!o) return bad("Order not found", 404);
  if (!o.delivery_partner) return bad("No partner is assigned to this order.");
  const p = c.db.partners.find((x) => x.id === o.delivery_partner); if (p) p.is_available = true;
  o.delivery_partner = null; o.assigned_at = null; return ok({ success: true, order: orderOut(c.db, o) });
});

// ─── Dispatch ───────────────────────────────────────────────────────────────
export async function handleOwnerDemo(req: DemoRequest): Promise<DemoResponse | null> {
  const db = loadDB();
  for (const [m, re, h] of R) {
    if (m !== req.method) continue;
    const match = req.path.match(re);
    if (!match) continue;
    const res = await h({ ...req, db, p: match.slice(1), email: emailFromCustomerToken(req.auth) });
    if (req.method !== "GET") saveDB(db);
    return res;
  }
  return null;
}
