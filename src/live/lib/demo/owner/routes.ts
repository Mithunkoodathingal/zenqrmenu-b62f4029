/**
 * TEMPORARY in-browser demo server for the demo owner account. Implements the
 * same URLs and response shapes the Django backend uses (or is planned to use)
 * so screens are exercised exactly as they will be against the real server.
 * Unknown routes answer 404, so screens still show their honest "not available
 * yet" state. Delete with src/lib/demo once the backend ships.
 */
import {
  DEMO_OWNER_EMAIL,
  DEMO_OWNER_ORDER_BASE,
  DEMO_OWNER_PASSWORD,
  DEMO_OWNER_RESTAURANT_ID,
  DEMO_OWNER_TOKEN,
  DEMO_OWNER_USERNAME,
  DEMO_STAFF_TOKEN_PREFIX,
  defaultNotifyPrefs,
  isOwnerDemoOrder,
  type DOutboxMessage,
  loadDB,
  mainBranch,
  nextId,
  saveDB,
  resetDB,
  type DCoupon,
  type DItem,
  type DOrder,
  type OwnerDB,
} from "./db";
import {
  applyOrderStatus,
  available,
  level,
  orderUsage,
  portionsAvailable,
  StockError,
  shortfalls,
  stockKey,
  stockStatus,
} from "@live/lib/inventoryRules";
import { normalizePricing } from "@live/lib/pricing";
import { extractMenuItemType } from "@live/lib/menuItemType";
import { syncDemoDispatch, getDemoDispatch, startDemoTrip } from "./dispatch";
import { calculateDemoDeliveryQuote } from "../deliveryQuote";
import { handleSubscription, checkCreation } from "../subscriptions/routes";
import { hasFeature } from "@live/lib/subscriptions/model";
import { loadSubscription } from "../subscriptions/store";
import {
  handleLogistics,
  isLogisticsPath,
  logisticsAttach,
  logisticsOnStatus,
  logisticsHandoverCode,
} from "../logistics/routes";
import { canWrite, ridersOnly } from "@live/lib/staffAccess";
import { parseCuisines } from "@live/lib/restaurantCuisines";

export interface DemoRequest {
  method: string;
  path: string;
  query: URLSearchParams;
  body: unknown;
  auth: string | null;
}
export interface DemoResponse {
  status: number;
  data: unknown;
}
/** Who is calling: the owner, a staff member, one of the restaurant's own riders, or nobody signed in to the portal. */
export type Actor =
  | { kind: "owner" }
  | { kind: "staff"; id: number; role: string; branch_id: number | null; name: string }
  | { kind: "rider"; id: number; branch_id: number | null; name: string }
  | null;
type Ctx = DemoRequest & { db: OwnerDB; p: string[]; email: string | null; actor: Actor; scope: number | null };
export function actorFromAuth(db: OwnerDB, auth: string | null): Actor {
  const t = auth?.replace(/^Bearer\s+/i, "") ?? "";
  if (t === DEMO_OWNER_TOKEN) return { kind: "owner" };
  if (!t.startsWith(DEMO_STAFF_TOKEN_PREFIX)) return null;
  const ref = t.slice(DEMO_STAFF_TOKEN_PREFIX.length);
  const id = Number(ref.slice(1));
  if (ref.startsWith("p")) {
    const p = db.partners.find((x) => x.id === id && x.is_active);
    return p ? { kind: "rider", id: p.id, branch_id: p.branch_id ?? null, name: `${p.first_name} ${p.last_name}`.trim() } : null;
  }
  const s = db.staff.find((x) => x.id === id && x.is_active);
  if (!s) return null;
  if (s.role === "owner") return { kind: "owner" };
  return { kind: "staff", id: s.id, role: s.role, branch_id: s.branch_id ?? null, name: `${s.first_name} ${s.last_name}`.trim() };
}
/** Keeps only rows of the branch in scope; no scope (owner on "All branches") keeps everything. */
const inScope = <T,>(c: Ctx, rows: T[], branchOf: (x: T) => number | null | undefined) =>
  c.scope === null ? rows : rows.filter((x) => branchOf(x) === c.scope);

/** The code that finishes a pickup/delivery: Porter's OTP while its booking is live, otherwise OrbitDine's own. */
export function handoverFor(o: DOrder): { code: string | null; source: "orbitdine" | "porter" } {
  if (o.order_type === "delivery") {
    const d = getDemoDispatch(o.id);
    const porter = logisticsHandoverCode(o.id) ?? (d?.provider === "porter" && d.otp && ["booked", "out_for_delivery", "delivered"].includes(d.state) ? d.otp : null);
    if (porter) return { code: porter, source: "porter" };
  }
  return { code: o.handover_code ?? null, source: "orbitdine" };
}

// ─── Notifications (simulated email and WhatsApp; nothing leaves the browser) ─
const EVENT_TEXT: Record<string, [string, string]> = {
  order_received: ["New order received", "A new {type} order {no} for ₹{total} from {customer} is waiting to be accepted."],
  order_confirmed: ["Order confirmed", "Order {no} was accepted."],
  order_preparing: ["Order preparing", "The kitchen started preparing order {no}."],
  order_ready: ["Order ready", "Order {no} is ready for {handoff}."],
  order_out_for_delivery: ["Out for delivery", "Order {no} left the restaurant."],
  order_delivered: ["Order delivered", "Order {no} was handed over to {customer}."],
  system: ["Test message", "This is a test message from OrbitDine. Your {channel} alerts are working."],
};
const notifyState = (db: OwnerDB) => (db.notify ??= { prefs: defaultNotifyPrefs(), outbox: [], inbox: [] });
function sendMessages(db: OwnerDB, event: string, vars: Record<string, string>, extra: { order_id?: number; branch_id?: number }, only?: "email" | "whatsapp"): DOutboxMessage[] {
  const n = notifyState(db);
  const [title, tpl] = EVENT_TEXT[event] ?? EVENT_TEXT.system!;
  const brand = String(db.restaurant.name ?? "Restaurant");
  const branch = extra.branch_id ? branchName(db, extra.branch_id) : "";
  const sent: DOutboxMessage[] = [];
  for (const channel of ["email", "whatsapp"] as const) {
    if (only && only !== channel) continue;
    const enabled = channel === "email" ? n.prefs.email_enabled : n.prefs.whatsapp_enabled;
    const to = (channel === "email" ? n.prefs.email_address : n.prefs.whatsapp_number)?.trim() ?? "";
    if (!enabled || !to) continue;
    const text = tpl.replace(/\{(\w+)\}/g, (_m, k: string) => (k === "channel" ? (channel === "email" ? "email" : "WhatsApp") : (vars[k] ?? "")));
    const msg: DOutboxMessage = {
      id: nextId(db), channel, to, event, order_id: extra.order_id, branch_id: extra.branch_id, status: "delivered", created_at: nowIso(),
      subject: `${title} · ${brand}${branch ? ` (${branch})` : ""}`,
      body: channel === "email" ? `Hello,\n\n${text}\n\n${brand}${branch ? ` · ${branch}` : ""}\nSent by OrbitDine` : `*${brand}*${branch ? ` · ${branch}` : ""}\n${text}`,
    };
    n.outbox.unshift(msg); sent.push(msg);
  }
  n.outbox = n.outbox.slice(0, 60);
  return sent;
}
const STATUS_EVENT: Record<string, string> = { confirmed: "order_confirmed", preparing: "order_preparing", ready: "order_ready", out_for_delivery: "order_out_for_delivery", completed: "order_delivered", delivered: "order_delivered" };
/** Records an order event in the inbox and sends it on every enabled channel. */
export function emitOrderEvent(db: OwnerDB, o: DOrder, event: string) {
  const n = notifyState(db);
  if (n.prefs.events[event] === false) return;
  const vars = { no: o.order_number, total: String(o.total_price), customer: o.customer_name || "the diner", type: o.order_type === "dinein" ? "dine-in" : o.order_type, handoff: o.order_type === "delivery" ? "the rider" : o.order_type === "pickup" ? "collection" : "serving" };
  const [title, tpl] = EVENT_TEXT[event] ?? EVENT_TEXT.system!;
  n.inbox.unshift({ id: nextId(db), type: event, title, message: tpl.replace(/\{(\w+)\}/g, (_m, k: string) => (vars as Record<string, string>)[k] ?? ""), order_id: o.id, branch_id: o.branch_id, read: false, created_at: nowIso() });
  n.inbox = n.inbox.slice(0, 60);
  sendMessages(db, event, vars, { order_id: o.id, branch_id: o.branch_id });
}
type Handler = (c: Ctx) => DemoResponse | Promise<DemoResponse>;

const ok = (data: unknown, status = 200): DemoResponse => ({ status, data });
const bad = (detail: string, status = 400): DemoResponse => ({
  status,
  data: { detail, error: detail },
});
const nowIso = () => new Date().toISOString();
const num = (v: unknown, d = 0) =>
  v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? d : Number(v);
const B = (c: Ctx) => (c.body ?? {}) as Record<string, any>;

// ─── Customer identity (demo customer tokens) ───────────────────────────────
export function emailFromCustomerToken(auth: string | null): string | null {
  const t = auth?.replace(/^Bearer\s+/i, "") ?? "";
  if (t === "demo-customer-token") return "demo@orbitdine.com";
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
    id: i.id,
    name: i.name,
    unit: i.unit,
    unit_cost: i.unit_cost,
    sku: i.sku ?? "",
    low_stock_threshold: i.low_stock_threshold,
    stock: l.on_hand,
    reserved: l.reserved,
    available: available(l),
    status: stockStatus(l, i.low_stock_threshold),
    branch_id: branch,
    branch_name: branchName(db, branch),
    updated_at: i.updated_at,
    linked_menu_item_ids: db.recipes
      .filter((r) => r.lines.some((x) => x.inventory_item === id))
      .map((r) => r.food_item),
  };
}

function ledgerRow(db: OwnerDB, e: OwnerDB["ledger"][number]) {
  const KIND: Record<string, string> = {
    reserve: "reserved",
    release: "released",
    deduct: "consumed",
    purchase: "restock",
    opening: "correction",
  };
  return {
    ...e,
    ingredient_name:
      db.ingredients.find((i) => i.id === e.ingredient_id)?.name ?? "Deleted ingredient",
    unit: db.ingredients.find((i) => i.id === e.ingredient_id)?.unit ?? "",
    branch_name: branchName(db, e.branch_id),
    reason: e.kind === "adjustment" ? e.reason : (KIND[e.kind] ?? e.kind),
  };
}

function itemOut(db: OwnerDB, i: DItem) {
  return {
    ...i,
    ...normalizePricing(i),
    recipe_id: db.recipes.find((r) => r.food_item === i.id)?.id ?? null,
  };
}

function effectiveItem(db: OwnerDB, i: DItem, branch: number) {
  const o = db.overrides.find((x) => x.food_item === i.id && x.branch === branch);
  const catOff = db.categoryOverrides.some(
    (x) => x.category === i.category && x.branch === branch && !x.is_available,
  );
  const recipe = db.recipes.find((r) => r.food_item === i.id);
  const portions = portionsAvailable(db.stock, branch, recipe);
  const price = o?.price ?? i.price;
  const pricing = normalizePricing({ price, original_price: i.original_price });
  const reason = !i.is_available
    ? "Paused by restaurant"
    : o?.is_available === false
      ? "Not served at this branch"
      : catOff
        ? "Category hidden at this branch"
        : portions < 1
          ? "Out of stock"
          : null;
  return {
    ...i,
    ...pricing,
    is_available: !reason,
    unavailable_reason: reason,
    portions_left: Number.isFinite(portions) ? portions : null,
  };
}

function accountFor(db: OwnerDB, branch: number) {
  const a = db.accounts.find((x) => x.branch_id === branch);
  const parent = db.payment;
  if (a?.mode === "own" && a.verified)
    return {
      key_id: a.razorpay_key_id,
      merchant: a.merchant_name ?? "Branch account",
      source: "branch" as const,
    };
  return {
    key_id: String(parent.razorpay_key_id ?? ""),
    merchant: String(parent.merchant_name ?? "Parent account"),
    source: (a?.mode === "own" ? "parent_fallback" : "parent") as "parent" | "parent_fallback",
  };
}

function partnerRow(db: OwnerDB, id: number | null) {
  const p = db.partners.find((x) => x.id === id);
  return p
    ? {
        id: p.id,
        name: `${p.first_name} ${p.last_name}`.trim(),
        phone: p.phone,
        photo: p.profile_photo,
        latitude: p.latitude,
        longitude: p.longitude,
        updated_at: p.last_location_update,
      }
    : null;
}

export function orderOut(db: OwnerDB, o: DOrder) {
  const res = db.reservations.find((r) => r.order_id === o.id);
  const dispatch = getDemoDispatch(o.id);
  return {
    ...o,
    delivery_status: dispatch?.state,
    handover_code: handoverFor(o).code,
    handover_code_source: handoverFor(o).source,
    handover_confirmed: !!o.handover_confirmed_at,
    items: o.order_items.map((i) => ({ ...i, name: i.food_item_name })),
    total_price_cached: o.total_price,
    grand_total: o.total_price,
    branch_name: branchName(db, o.branch_id),
    kitchen_status: o.status,
    delivery_partner: partnerRow(db, o.delivery_partner),
    delivery_partner_id: o.delivery_partner,
    stock_state:
      res?.state ?? (orderUsage(o.order_items, db.recipes).length ? "not_reserved" : "no_recipe"),
    restaurant_name: db.restaurant.name,
    restaurant_latitude: db.location.latitude,
    restaurant_longitude: db.location.longitude,
  };
}

function couponOut(c: DCoupon) {
  return c;
}

// ─── Coupons ────────────────────────────────────────────────────────────────
export function validateCoupon(
  db: OwnerDB,
  code: string,
  amount: number,
  email: string | null,
  items: { price: number; quantity: number }[] = [],
) {
  const c = db.coupons.find((x) => x.code.toLowerCase() === code.trim().toLowerCase());
  if (!c || !c.is_active) return { error: "This coupon code isn't valid." };
  if (!email) return { error: "Sign in with a verified customer account to use coupons." };
  const t = Date.now();
  if (c.valid_from && t < Date.parse(c.valid_from))
    return { error: "This coupon hasn't started yet." };
  if (c.valid_until && t > Date.parse(c.valid_until)) return { error: "This coupon has expired." };
  if (!c.applicable_days.includes(new Date().getDay()))
    return { error: "This coupon can't be used today." };
  if (amount < c.minimum_order_amount)
    return {
      error: `Add ₹${(c.minimum_order_amount - amount).toFixed(0)} more to use this coupon.`,
    };
  if (c.usage_limit !== null && c.used_count >= c.usage_limit)
    return { error: "This coupon has been fully used." };
  if (
    c.audience === "selected" &&
    !c.customer_emails.map((e) => e.toLowerCase()).includes(email.toLowerCase())
  )
    return { error: "This offer isn't available on your account." };
  if (c.per_user_limit !== null) {
    const used = db.orders.filter(
      (o) =>
        o.coupon_code === c.code &&
        o.customer_email.toLowerCase() === email.toLowerCase() &&
        o.status !== "cancelled",
    ).length;
    if (used >= c.per_user_limit) return { error: "You've already used this coupon." };
  }
  let discount = 0;
  if (c.discount_type === "percent") discount = amount * (c.value / 100);
  else if (c.discount_type === "fixed") discount = c.value;
  else
    discount =
      items.length && items.reduce((n, i) => n + i.quantity, 0) >= 2
        ? Math.min(...items.map((i) => i.price))
        : 0;
  if (c.maximum_discount) discount = Math.min(discount, c.maximum_discount);
  discount = Math.round(Math.min(discount, amount) * 100) / 100;
  return { coupon: c, discount };
}

function visibleOffers(db: OwnerDB, email: string | null) {
  const live = db.coupons.filter(
    (c) =>
      c.is_active && c.show_on_menu && (!c.valid_until || Date.parse(c.valid_until) > Date.now()),
  );
  const forMe = live.filter(
    (c) =>
      c.audience === "everyone" ||
      (email && c.audience === "signed_in") ||
      (email &&
        c.audience === "selected" &&
        c.customer_emails.map((e) => e.toLowerCase()).includes(email.toLowerCase())),
  );
  const locked = email ? 0 : live.filter((c) => c.audience !== "everyone").length;
  return {
    offers: forMe.map((c) => ({
      code: c.code,
      description: c.description,
      discount_type: c.discount_type,
      value: c.value,
      minimum_order_amount: c.minimum_order_amount,
      audience: c.audience,
      personal: c.audience === "selected",
    })),
    locked_count: locked,
  };
}

// ─── Orders ─────────────────────────────────────────────────────────────────
function ledgerFromStock(
  db: OwnerDB,
  kind: "reserve" | "deduct" | "release",
  order: DOrder,
  lines: { ingredient_id: number; quantity: number }[],
) {
  for (const l of lines) {
    const after = level(db.stock, l.ingredient_id, order.branch_id);
    db.ledger.unshift({
      id: nextId(db),
      ingredient_id: l.ingredient_id,
      branch_id: order.branch_id,
      delta: kind === "deduct" ? -l.quantity : 0,
      kind,
      note: `${kind === "reserve" ? "Held" : kind === "deduct" ? "Used" : "Returned"} ${l.quantity} for order ${order.order_number}`,
      user: "system",
      order_id: order.id,
      on_hand_after: after.on_hand,
      reserved_after: after.reserved,
      created_at: nowIso(),
    });
  }
}

function shortfallMessage(db: OwnerDB, order: DOrder) {
  const usage = orderUsage(order.order_items, db.recipes);
  const s = shortfalls(db.stock, order.branch_id, usage);
  return (
    `Not enough stock at ${branchName(db, order.branch_id)}: ` +
    s
      .map((x) => {
        const i = db.ingredients.find((g) => g.id === x.ingredient_id);
        return `${i?.name} needs ${x.quantity} ${i?.unit}, ${x.available} available`;
      })
      .join("; ") +
    ". Record a purchase or adjust stock, then try again."
  );
}

export function setOrderStatus(db: OwnerDB, order: DOrder, status: string): DemoResponse | null {
  // Pickup/delivery only finish through the diner's 4-digit handover code.
  if (
    (status === "completed" || status === "delivered") &&
    handoverFor(order).code &&
    !order.handover_confirmed_at
  )
    return bad("This order finishes when the diner's 4-digit handover code is confirmed.", 409);
  const prev = db.reservations.find((r) => r.order_id === order.id) ?? null;
  try {
    const r = applyOrderStatus(
      db.stock,
      prev,
      {
        id: order.id,
        branch_id: order.branch_id,
        usage: orderUsage(order.order_items, db.recipes),
      },
      status,
    );
    db.stock = r.stock;
    db.reservations = db.reservations
      .filter((x) => x.order_id !== order.id)
      .concat(r.reservation ? [r.reservation] : []);
    if (r.kind && r.reservation) ledgerFromStock(db, r.kind, order, r.reservation.lines);
  } catch (e) {
    if (e instanceof StockError) return bad(shortfallMessage(db, order), 409);
    throw e;
  }
  order.status = status;
  order.updated_at = nowIso();
  order.status_history.push({ status, created_at: order.updated_at });
  if (status === "completed" && order.payment_method === "cash") order.payment_status = "paid";
  if (["completed", "cancelled"].includes(status) && order.delivery_partner) {
    const p = db.partners.find((x) => x.id === order.delivery_partner);
    if (p) p.is_available = true;
  }
  syncDemoDispatch(order);
  if (order.order_type === "delivery") logisticsOnStatus(order.id, status);
  if (STATUS_EVENT[status]) emitOrderEvent(db, order, STATUS_EVENT[status]!);
  return null;
}

export function createOwnerOrder(
  db: OwnerDB,
  b: Record<string, any>,
  email: string | null,
  profile?: { name?: string; phone?: string; marketing_opt_in?: boolean },
): DemoResponse {
  const monthlyLimit = checkCreation("orders");
  if (monthlyLimit) return bad(monthlyLimit, 403);
  const requestedType = b.order_type ?? (b.table ? "dinein" : "pickup");
  if (
    ["delivery", "pickup"].includes(requestedType) &&
    !hasFeature(loadSubscription(), requestedType)
  )
    return bad("Growth or Pro is required for delivery and pickup.", 403);
  const table = b.table ? db.tables.find((t) => t.id === Number(b.table)) : null;
  const type = (b.order_type ?? (table ? "dinein" : "pickup")) as DOrder["order_type"];
  if (type !== "dinein" && !email) return bad("Sign in to place pickup or delivery orders.", 401);
  const branchId =
    table?.branch_id ??
    (db.branches.some((x) => x.id === Number(b.branch)) ? Number(b.branch) : mainBranch(db).id);
  const lines: DOrder["order_items"] = [];
  for (const l of (b.items ?? []) as {
    food_item_id: number;
    quantity: number;
    selected_addons_ids?: number[];
  }[]) {
    const base = db.items.find((i) => i.id === Number(l.food_item_id));
    if (!base) return bad("An item in your basket no longer exists.");
    const eff = effectiveItem(db, base, branchId);
    if (!eff.is_available) return bad(`${base.name} is unavailable: ${eff.unavailable_reason}.`);
    if (eff.portions_left !== null && eff.portions_left < l.quantity)
      return bad(`Only ${eff.portions_left} × ${base.name} left today.`);
    const addons = base.addons.filter((a) => (l.selected_addons_ids ?? []).includes(a.id));
    lines.push({
      id: nextId(db),
      food_item: base.id,
      food_item_name: base.name,
      quantity: l.quantity,
      price: eff.price + addons.reduce((s, a) => s + a.price, 0),
      selected_addons: addons,
    });
  }
  if (!lines.length) return bad("Your basket is empty.");
  const subtotal = Math.round(lines.reduce((s, l) => s + l.price * l.quantity, 0) * 100) / 100;
  let discount = 0;
  let couponCode: string | undefined;
  if (b.coupon_code) {
    const v = validateCoupon(db, String(b.coupon_code), subtotal, email, lines);
    if ("error" in v) return bad(v.error!);
    discount = v.discount;
    couponCode = v.coupon.code;
    v.coupon.used_count += 1;
  }
  const tip = num(b.tip_amount);
  const deliveryQuote =
    type === "delivery" && b.delivery_latitude != null && b.delivery_longitude != null
      ? calculateDemoDeliveryQuote(
          {
            latitude: Number(db.location.latitude),
            longitude: Number(db.location.longitude),
            max_km: Number(db.zone.max_delivery_km),
            free_km: Number(db.zone.free_delivery_km),
            per_km: Number(db.zone.charge_per_extra_km),
            minimum: Number(db.zone.minimum_delivery_order),
            prep: Number(db.zone.average_prep_minutes),
            enabled: !!db.zone.enable_delivery,
          },
          { latitude: Number(b.delivery_latitude), longitude: Number(b.delivery_longitude) },
        )
      : null;
  if (deliveryQuote && !deliveryQuote.inside_area)
    return bad("This address is outside the restaurant's delivery area.");
  if (deliveryQuote && subtotal < deliveryQuote.minimum_order_amount)
    return bad("The basket is below the delivery minimum.");
  const acct = accountFor(db, branchId);
  const pay = b.payment_method === "online" ? "online" : "cash";
  const id =
    DEMO_OWNER_ORDER_BASE +
    1 +
    db.orders.reduce((m, o) => Math.max(m, o.id - DEMO_OWNER_ORDER_BASE), 0);
  const order: DOrder = {
    id,
    order_number: `ZD-${1000 + id - DEMO_OWNER_ORDER_BASE}`,
    restaurant: DEMO_OWNER_RESTAURANT_ID,
    branch_id: branchId,
    table: table?.id ?? null,
    table_number: table?.table_number ?? "",
    order_type: type,
    status: "pending",
    customer_name: b.customer_name ?? "",
    customer_phone: b.customer_phone ?? "",
    customer_email: email ?? b.customer_email ?? "",
    customer_address: b.customer_address,
    customer_note: b.customer_note,
    subtotal,
    discount_amount: discount,
    coupon_code: couponCode,
    delivery_latitude: b.delivery_latitude,
    delivery_longitude: b.delivery_longitude,
    tip_amount: tip,
    total_price: Math.max(0, subtotal - discount + tip + (deliveryQuote?.delivery_charge ?? 0)),
    payment_method: pay,
    payment_status: "pending",
    payment_account: acct.key_id,
    razorpay_payment_id: pay === "online" ? `pay_demo${id}` : undefined,
    settlement_status: "pending",
    delivery_partner: null,
    order_items: lines,
    ...(type !== "dinein"
      ? {
          handover_code: String(1000 + Math.floor(Math.random() * 9000)),
          handover_confirmed_at: null,
        }
      : {}),
    created_at: nowIso(),
    updated_at: nowIso(),
    status_history: [{ status: "pending", created_at: nowIso() }],
  };
  if (type === "delivery" && b.logistics_quote_id) {
    // OrbitDine logistics: the customer pays exactly the delivery charge approved at checkout.
    try {
      const charge = logisticsAttach({
        quote_id: Number(b.logistics_quote_id),
        order_id: order.id,
        order_number: order.order_number,
        customer_name: order.customer_name,
        payment_method: pay,
        food_total_rupees: subtotal - discount,
      });
      order.total_price = Math.max(0, subtotal - discount + tip + charge);
    } catch (e) {
      return bad(e instanceof Error ? e.message : "Delivery is unavailable.", 409);
    }
  }
  db.orders.push(order);
  if (email) {
    const c = db.customers.find((x) => x.email.toLowerCase() === email.toLowerCase());
    if (c) {
      c.orders += 1;
      c.spend += order.total_price;
      c.last_order_at = order.created_at;
      if (profile?.marketing_opt_in !== undefined && !c.unsubscribed_at)
        c.marketing_opt_in = profile.marketing_opt_in;
    } else
      db.customers.push({
        id: nextId(db),
        name: profile?.name || order.customer_name || email.split("@")[0],
        email,
        phone: profile?.phone || order.customer_phone,
        marketing_opt_in: !!profile?.marketing_opt_in,
        unsubscribed_at: null,
        orders: 1,
        spend: order.total_price,
        last_order_at: order.created_at,
        unsubscribe_token: `u-${nextId(db)}`,
      });
  }
  emitOrderEvent(db, order, "order_received");
  return ok(orderOut(db, order), 201);
}

export function ownerPublicMenu(db: OwnerDB, tableId: number) {
  const table = db.tables.find((t) => t.id === tableId) ?? db.tables[0];
  const items = db.items.map((i) => effectiveItem(db, i, table.branch_id));
  return {
    restaurant: {
      id: DEMO_OWNER_RESTAURANT_ID,
      name: String(db.restaurant.name),
      address: String(db.restaurant.address ?? ""),
      logo: db.restaurant.logo as string | null,
      cover_image: db.restaurant.cover_image as string | null,
      phone: String(db.restaurant.phone ?? ""),
      email: String(db.restaurant.email ?? ""),
      cuisines: parseCuisines(db.restaurant.cuisines ?? db.restaurant.cuisine_type),
    },
    table_number: table.table_number,
    branch_id: table.branch_id,
    branch_name: branchName(db, table.branch_id),
    categories: db.categories.filter(
      (c) =>
        !db.categoryOverrides.some(
          (x) => x.category === c.id && x.branch === table.branch_id && !x.is_available,
        ),
    ),
    items: items.map((i) => ({
      id: i.id,
      name: i.name,
      price: i.price,
      original_price: i.original_price,
      description: extractMenuItemType(i.description).description,
      category: i.category,
      is_available: i.is_available,
      image: i.image,
      is_veg: i.is_veg,
      addons: i.addons,
      unavailable_reason: i.unavailable_reason,
    })),
  };
}

// ─── Route table ────────────────────────────────────────────────────────────
const R: [string, RegExp, Handler][] = [];
const on = (m: string, re: string, h: Handler) =>
  R.push([m, new RegExp(`^${re.replace(/\{id\}/g, "(\\d+)").replace(/\{s\}/g, "([^/]+)")}/?$`), h]);
const findOr404 = <T>(arr: T[], pred: (x: T) => boolean): T | null => arr.find(pred) ?? null;

// Auth & session
on("POST", "/api/login/", (c) => {
  const b = B(c);
  const u = String(b.username ?? "")
    .trim()
    .toLowerCase();
  if (![DEMO_OWNER_USERNAME, DEMO_OWNER_EMAIL].includes(u)) return bad("Unknown demo user", 400);
  if (b.password !== DEMO_OWNER_PASSWORD)
    return ok({ success: false, error: "Wrong password. The demo password is demo1234." }, 400);
  return ok({
    success: true,
    user: { username: DEMO_OWNER_USERNAME, email: DEMO_OWNER_EMAIL },
    access: DEMO_OWNER_TOKEN,
    refresh: DEMO_OWNER_TOKEN,
  });
});
on("GET", "/api/auth/user/", (c) =>
  ok({
    authenticated: true,
    user:
      c.actor && c.actor.kind !== "owner"
        ? { username: c.actor.name, email: "" }
        : { username: DEMO_OWNER_USERNAME, email: DEMO_OWNER_EMAIL },
  }),
);
on("POST", "/api/auth/refresh/", (c) => {
  const t = String(B(c).refresh ?? "");
  return ok({ access: t.startsWith(DEMO_STAFF_TOKEN_PREFIX) ? t : DEMO_OWNER_TOKEN });
});
// Staff and rider sign-in: phone number or employee ID, with the PIN or password set in Staff / Delivery Partners.
const digits = (v: unknown) => String(v ?? "").replace(/\D/g, "").slice(-10);
on("POST", "/api/staff/login/", (c) => {
  const b = B(c);
  const idf = String(b.identifier ?? "").trim();
  const secret = String(b.secret ?? b.pin ?? b.password ?? "");
  if (!idf || !secret) return bad("Enter your phone number or employee ID and your PIN.", 400);
  const phone = digits(idf);
  const s = c.db.staff.find((x) => x.employee_id.toLowerCase() === idf.toLowerCase() || (phone.length >= 8 && digits(x.phone) === phone));
  const p = s ? undefined : c.db.partners.find((x) => phone.length >= 8 && digits(x.phone) === phone);
  const who = s ?? p;
  const match = s ? (!!s.pin && s.pin === secret) || (!!s.password && s.password === secret) : !!p?.pin && p.pin === secret;
  if (!who || !match) return bad("Those sign-in details don't match. Ask your manager to check them.", 400);
  if (!who.is_active) return bad("This account is switched off. Ask your manager.", 403);
  who.last_login_at = nowIso();
  const token = `${DEMO_STAFF_TOKEN_PREFIX}${s ? "s" : "p"}${who.id}`;
  const name = `${who.first_name} ${who.last_name}`.trim();
  return ok({
    success: true, access: token, refresh: token,
    user: { username: name, email: who.email ?? "" },
    staff: { id: who.id, name, role: s ? s.role : "delivery", restaurant_id: DEMO_OWNER_RESTAURANT_ID, branch_id: who.branch_id ?? null, branch_name: who.branch_id ? branchName(c.db, who.branch_id) : null },
  });
});
on("POST", "/api/logout/", () => ok({ success: true }));
on("POST", "/api/demo/reset/", () => {
  resetDB();
  return ok({ success: true });
});

// Subscription responses are centralized in ../subscriptions/routes.
// Plan purchase runs through the simulated payment window (lib/razorpay.ts); no charge is made.
// Rider app (/staff/deliveries): the signed-in rider sees every active delivery order of the demo restaurant.
const riderStatus = (o: DOrder): "assigned" | "started" | "delivered" | "cancelled" => {
  const d = getDemoDispatch(o.id);
  if (o.status === "cancelled") return "cancelled";
  if (o.handover_confirmed_at || d?.state === "delivered") return "delivered";
  return d?.state === "out_for_delivery" ? "started" : "assigned";
};
on("GET", "/api/delivery/my-assignments/", (c) =>
  ok(
    inScope(c, c.db.orders, (o) => o.branch_id)
      .filter((o) => o.order_type === "delivery" && o.status !== "cancelled")
      // A signed-in rider sees only trips given to them; Porter trips never appear here.
      .filter((o) => c.actor?.kind !== "rider" || o.delivery_partner === c.actor.id)
      .filter((o) => handoverFor(o).source !== "porter")
      .map((o) => ({
        branch_name: branchName(c.db, o.branch_id),
        handover_code_required: true,
        id: o.id,
        order_id: o.id,
        order_number: o.order_number,
        customer_name: o.customer_name,
        customer_phone: o.customer_phone,
        address: o.customer_address,
        status: riderStatus(o),
        total_price: o.total_price,
      })),
  ),
);
on("POST", "/api/delivery/assignments/{id}/{s}/", (c) => {
  const o = c.db.orders.find((x) => x.id === Number(c.p[0]));
  if (!o) return bad("Delivery not found", 404);
  if (c.p[1] === "location") return ok({ success: true });
  if (c.p[1] === "start") {
    if (!o.delivery_partner) {
      o.delivery_partner = c.actor?.kind === "rider" ? c.actor.id : (c.db.partners?.[0]?.id ?? 1);
      o.assigned_at = nowIso();
    }
    if (!["ready", "completed"].includes(o.status)) {
      const e = setOrderStatus(c.db, o, "ready");
      if (e) return e;
    }
    try {
      startDemoTrip(o);
    } catch (e) {
      return bad(e instanceof Error ? e.message : "Could not start", 400);
    }
    return ok({ success: true, status: "started" });
  }
  // Delivered only with the diner's 4-digit code: the rider asks for it at the door.
  if (o.handover_confirmed_at) return ok({ success: true, status: "delivered" });
  const given = String(B(c).handover_code ?? "").trim();
  if (!/^\d{4}$/.test(given)) return bad("Enter the diner's 4-digit handover code to confirm delivery.", 400);
  if (given !== handoverFor(o).code) return bad("That code doesn't match. Ask the diner to read it again.", 400);
  o.handover_confirmed_at = nowIso();
  const e = setOrderStatus(c.db, o, "completed");
  if (e) { o.handover_confirmed_at = null; return e; }
  syncDemoDispatch(o);
  return ok({ success: true, status: "delivered" });
});
on("POST", "/subscription/api/create/", (c) =>
  ok({
    order_id: `order_demo_${Date.now()}`,
    amount: 99900,
    currency: "INR",
    key: "rzp_test_demo",
    prefill: { name: "Demo owner", email: DEMO_OWNER_EMAIL },
    plan_id: B(c).plan_id,
  }),
);
on("POST", "/subscription/api/verify/", () =>
  ok({ success: true, message: "Demo payment verified" }),
);

// Restaurant profile & settings
on("GET", "/menu/api/restaurant/", (c) => ok(c.db.restaurant));
const saveProfile: Handler = (c) => {
  Object.assign(c.db.restaurant, B(c), { id: DEMO_OWNER_RESTAURANT_ID });
  return ok(c.db.restaurant);
};
on("PUT", "/menu/api/restaurant/", saveProfile);
on("POST", "/menu/api/restaurant/", saveProfile);
on("PATCH", "/menu/api/restaurant/", saveProfile);
on("GET", "/menu/api/restaurant/location/", (c) => ok(c.db.location));
on("PUT", "/menu/api/restaurant/location/", (c) => {
  const b = B(c);
  const lat = Number(b.latitude),
    lng = Number(b.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180)
    return ok({ latitude: ["Pick a valid location on the map."] }, 400);
  c.db.location = { ...c.db.location, ...b, latitude: lat, longitude: lng };
  return ok(c.db.location);
});
on("GET", "/menu/api/restaurant/delivery-zone/", (c) => ok(c.db.zone));
on("PUT", "/menu/api/restaurant/delivery-zone/", (c) => {
  c.db.zone = { ...c.db.zone, ...B(c) };
  return ok(c.db.zone);
});
on("GET", "/menu/api/restaurant/working-hours/", (c) => ok(c.db.hours));
on("PUT", "/menu/api/restaurant/working-hours/", (c) => {
  c.db.hours = B(c);
  return ok(c.db.hours);
});
on("GET", "/menu/api/restaurant/settings/", (c) => ok(c.db.settings));
on("PUT", "/menu/api/restaurant/settings/", (c) => {
  c.db.settings = { ...c.db.settings, ...B(c) };
  return ok(c.db.settings);
});

// Menu
on("GET", "/menu/api/categories/", (c) => ok(c.db.categories));
on("POST", "/menu/api/categories/", (c) => {
  const name = String(B(c).name ?? "").trim();
  if (!name) return ok({ name: ["This field is required."] }, 400);
  const cat = { id: nextId(c.db), name };
  c.db.categories.push(cat);
  return ok(cat, 201);
});
on("PATCH", "/menu/api/categories/{id}/", (c) => {
  const x = findOr404(c.db.categories, (k) => k.id === +c.p[0]);
  if (!x) return bad("Not found", 404);
  Object.assign(x, B(c));
  return ok(x);
});
on("DELETE", "/menu/api/categories/{id}/", (c) => {
  c.db.categories = c.db.categories.filter((k) => k.id !== +c.p[0]);
  c.db.items = c.db.items.filter((i) => i.category !== +c.p[0]);
  return ok(null, 204);
});
on("GET", "/menu/api/items/", (c) => ok(c.db.items.map((i) => itemOut(c.db, i))));
const itemFields = (b: Record<string, any>, prev?: DItem): Partial<DItem> => {
  const out: Partial<DItem> = {};
  if (b.name !== undefined) out.name = String(b.name);
  if (b.description !== undefined) out.description = String(b.description);
  if (b.category !== undefined) out.category = Number(b.category);
  if (b.is_veg !== undefined) out.is_veg = b.is_veg === true || b.is_veg === "true";
  if (b.is_available !== undefined)
    out.is_available = b.is_available === true || b.is_available === "true";
  if (b.is_paused !== undefined)
    out.is_available = !(b.is_paused === true || b.is_paused === "true");
  if (b.image !== undefined) out.image = b.image || null;
  if (b.price !== undefined || b.original_price !== undefined) {
    const n = normalizePricing({
      price: b.price ?? prev?.price ?? 0,
      original_price: b.original_price !== undefined ? b.original_price : prev?.original_price,
    });
    out.price = n.price;
    out.original_price = n.original_price;
  }
  if (Array.isArray(b.addons)) out.addons = b.addons;
  return out;
};
on("POST", "/menu/api/items/", (c) => {
  const f = itemFields(B(c));
  if (!f.name || !f.price || !c.db.categories.some((k) => k.id === f.category))
    return ok({ detail: "Name, price and category are required." }, 400);
  const item: DItem = {
    id: nextId(c.db),
    name: f.name,
    price: f.price,
    original_price: f.original_price ?? null,
    description: f.description ?? "",
    category: f.category!,
    is_available: f.is_available ?? true,
    is_veg: f.is_veg ?? true,
    image: f.image ?? null,
    addons: f.addons ?? [],
  };
  c.db.items.push(item);
  return ok(itemOut(c.db, item), 201);
});
on("PATCH", "/menu/api/items/{id}/", (c) => {
  const x = findOr404(c.db.items, (i) => i.id === +c.p[0]);
  if (!x) return bad("Not found", 404);
  Object.assign(x, itemFields(B(c), x));
  return ok(itemOut(c.db, x));
});
on("DELETE", "/menu/api/items/{id}/", (c) => {
  c.db.items = c.db.items.filter((i) => i.id !== +c.p[0]);
  c.db.recipes = c.db.recipes.filter((r) => r.food_item !== +c.p[0]);
  return ok(null, 204);
});

// Tables & QR
on("GET", "/menu/api/tables/", (c) =>
  ok(inScope(c, c.db.tables, (t) => t.branch_id).map((t) => ({ ...t, branch_name: branchName(c.db, t.branch_id) }))),
);
on("POST", "/menu/api/tables/", (c) => {
  const n = String(B(c).table_number ?? "").trim();
  if (!n) return ok({ table_number: ["Required"] }, 400);
  // Table numbers repeat across branches ("Table 1" exists at each); each QR still opens its own branch.
  if (c.db.tables.some((t) => t.table_number === n && t.branch_id === branchParam(c)))
    return bad("A table with this number already exists.");
  const used = c.db.tables.map((t) => t.id - 990100);
  let k = 1;
  while (used.includes(k)) k++;
  const t = { id: 990100 + k, table_number: n, branch_id: branchParam(c) };
  c.db.tables.push(t);
  return ok({ ...t, branch_name: branchName(c.db, t.branch_id) }, 201);
});
on("DELETE", "/menu/api/tables/{id}/", (c) => {
  c.db.tables = c.db.tables.filter((t) => t.id !== +c.p[0]);
  return ok(null, 204);
});
on("GET", "/menu/api/qr/table/{id}/", (c) => ok({ url: `${location.origin}/menu/${c.p[0]}` }));
on("GET", "/menu/api/qr/pickup/", () =>
  ok({ url: `${location.origin}/pickup?restaurant=${DEMO_OWNER_RESTAURANT_ID}` }),
);
on("GET", "/menu/api/qr/delivery/", () =>
  ok({ url: `${location.origin}/delivery?restaurant=${DEMO_OWNER_RESTAURANT_ID}` }),
);

// Orders & kitchen
on("GET", "/menu/api/orders/", (c) =>
  ok(inScope(c, [...c.db.orders].reverse(), (o) => o.branch_id).map((o) => orderOut(c.db, o))),
);
on("GET", "/menu/api/orders/{id}/", (c) => {
  const o = findOr404(c.db.orders, (x) => x.id === +c.p[0]);
  return o ? ok(orderOut(c.db, o)) : bad("Not found", 404);
});
on("GET", "/menu/api/orders/{id}/public/", (c) => {
  const o = findOr404(c.db.orders, (x) => x.id === +c.p[0]);
  return o ? ok(orderOut(c.db, o)) : bad("Not found", 404);
});
on("PATCH", "/menu/api/orders/{id}/", (c) => {
  const o = findOr404(c.db.orders, (x) => x.id === +c.p[0]);
  if (!o) return bad("Not found", 404);
  const s = B(c).status;
  if (s && s !== o.status) {
    const e = setOrderStatus(c.db, o, String(s));
    if (e) return e;
  }
  return ok(orderOut(c.db, o));
});
on("DELETE", "/menu/api/orders/{id}/", (c) => {
  const o = findOr404(c.db.orders, (x) => x.id === +c.p[0]);
  if (!o) return ok(null, 204);
  if (db_held(c.db, o.id)) setOrderStatus(c.db, o, "cancelled");
  c.db.orders = c.db.orders.filter((x) => x.id !== o.id);
  return ok(null, 204);
});
const db_held = (db: OwnerDB, id: number) =>
  db.reservations.some((r) => r.order_id === id && r.state === "reserved");
on("POST", "/menu/api/orders/", (c) =>
  createOwnerOrder(c.db, B(c), emailFromCustomerToken(c.auth)),
);
on("GET", "/kds/orders/", (c) =>
  ok(
    inScope(c, c.db.orders, (o) => o.branch_id)
      .filter(
        (o) =>
          !["completed", "cancelled"].includes(o.status) ||
          Date.now() - Date.parse(o.updated_at) < 6 * 3600e3,
      )
      .map((o) => orderOut(c.db, o)),
  ),
);
on("PATCH", "/kds/orders/{id}/status/", (c) => {
  const o = c.db.orders.find((x) => x.id === +c.p[0]);
  return o ? ok(orderOut(c.db, o)) : bad("Not found", 404);
});
on("PATCH", "/kds/orders/{id}/priority/", (c) => {
  const o = c.db.orders.find((x) => x.id === +c.p[0]);
  if (!o) return bad("Not found", 404);
  (o as any).kitchen_priority = B(c).kitchen_priority;
  return ok(orderOut(c.db, o));
});
on("POST", "/kds/orders/{id}/notes/", (c) =>
  ok({ id: nextId(c.db), order: +c.p[0], ...B(c), created_at: nowIso() }, 201),
);
on("GET", "/kds/statistics/", (c) =>
  ok({ active: c.db.orders.filter((o) => !["completed", "cancelled"].includes(o.status)).length }),
);
on("GET", "/menu/api/dashboard/widgets/", (c) => {
  const orders = inScope(c, c.db.orders, (o) => o.branch_id);
  const today = orders.filter(
    (o) => new Date(o.created_at).toDateString() === new Date().toDateString(),
  );
  return ok({
    todays_orders: today.length,
    live_orders: orders.filter((o) => !["completed", "cancelled"].includes(o.status)).length,
    kitchen_load: orders.filter((o) => ["confirmed", "preparing"].includes(o.status)).length,
    delivery_load: orders.filter(
      (o) => o.order_type === "delivery" && !["completed", "cancelled"].includes(o.status),
    ).length,
    pending_payments: orders.filter((o) => o.payment_status === "pending").length,
    todays_revenue: today
      .filter((o) => o.status !== "cancelled")
      .reduce((s, o) => s + o.total_price, 0),
  });
});
on("GET", "/menu/api/notifications/", (c) => ok(inScope(c, notifyState(c.db).inbox, (n) => n.branch_id ?? c.scope)));
on("POST", "/menu/api/notifications/read-all/", (c) => {
  notifyState(c.db).inbox.forEach((n) => (n.read = true));
  return ok(null, 204);
});
on("POST", "/menu/api/notifications/{id}/read/", (c) => {
  const n = notifyState(c.db).inbox.find((x) => x.id === +c.p[0]);
  if (n) n.read = true;
  return ok(null, 204);
});
on("GET", "/menu/api/notifications/preferences/", (c) => ok(notifyState(c.db).prefs));
const savePrefs: Handler = (c) => {
  const b = B(c);
  const n = notifyState(c.db);
  const next = { ...n.prefs, ...b, events: { ...n.prefs.events, ...(b.events ?? {}) } };
  const e: Record<string, string[]> = {};
  if (next.email_enabled && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(next.email_address ?? "").trim()))
    e.email_address = ["Enter the email address that should receive alerts."];
  if (next.whatsapp_enabled && String(next.whatsapp_number ?? "").replace(/\D/g, "").length < 10)
    e.whatsapp_number = ["Enter the WhatsApp number that should receive alerts, with country code."];
  if (Object.keys(e).length) return ok({ ...e, detail: Object.values(e)[0]![0] }, 400);
  n.prefs = next;
  return ok(n.prefs);
};
on("PATCH", "/menu/api/notifications/preferences/", savePrefs);
on("PUT", "/menu/api/notifications/preferences/", savePrefs);
on("POST", "/menu/api/notifications/test/", (c) => {
  const ch = String(B(c).channel);
  if (ch !== "email" && ch !== "whatsapp") return bad("Unknown channel.");
  const sent = sendMessages(c.db, "system", {}, {}, ch);
  if (!sent.length)
    return bad(`Switch ${ch === "email" ? "Email" : "WhatsApp"} on, add where to send it, and save before testing.`);
  return ok({ ok: true, delivery: sent[0] });
});
/** Messages sent on each channel, newest first. */
on("GET", "/menu/api/notifications/deliveries/", (c) =>
  ok(inScope(c, notifyState(c.db).outbox, (m) => m.branch_id ?? c.scope).map((m) => ({ ...m, branch_name: m.branch_id ? branchName(c.db, m.branch_id) : null }))),
);
on("GET", "/menu/api/search/", () => ok([]));

// Inventory (per-branch stock)
on("GET", "/menu/api/inventory/ingredients/", (c) => {
  const b = branchParam(c);
  return ok(c.db.ingredients.map((i) => ingredientRow(c.db, i.id, b)));
});
on("POST", "/menu/api/inventory/ingredients/", (c) => {
  const b = B(c);
  const name = String(b.name ?? "").trim();
  const unit = String(b.unit ?? "").trim();
  const errors: Record<string, string[]> = {};
  if (!name) errors.name = ["Name is required."];
  if (!unit) errors.unit = ["Unit is required."];
  if (c.db.ingredients.some((i) => i.name.toLowerCase() === name.toLowerCase()))
    errors.name = ["An ingredient with this name already exists."];
  if (num(b.stock) < 0) errors.stock = ["Opening stock can't be negative."];
  if (Object.keys(errors).length) return ok(errors, 400);
  const branch = branchParam(c);
  const ing = {
    id: nextId(c.db),
    name,
    unit,
    low_stock_threshold: num(b.low_stock_threshold),
    unit_cost: num(b.unit_cost),
    sku: b.sku ? String(b.sku) : undefined,
    updated_at: nowIso(),
  };
  c.db.ingredients.push(ing);
  for (const br of c.db.branches)
    c.db.stock[stockKey(ing.id, br.id)] = {
      on_hand: br.id === branch ? num(b.stock) : 0,
      reserved: 0,
    };
  if (num(b.stock) > 0)
    c.db.ledger.unshift({
      id: nextId(c.db),
      ingredient_id: ing.id,
      branch_id: branch,
      delta: num(b.stock),
      kind: "opening",
      reason: "correction",
      note: "Opening stock",
      user: "demo",
      on_hand_after: num(b.stock),
      reserved_after: 0,
      created_at: nowIso(),
    });
  return ok(ingredientRow(c.db, ing.id, branch), 201);
});
on("PATCH", "/menu/api/inventory/ingredients/{id}/", (c) => {
  const i = findOr404(c.db.ingredients, (x) => x.id === +c.p[0]);
  if (!i) return bad("Not found", 404);
  const b = B(c);
  if (b.name !== undefined) {
    const n = String(b.name).trim();
    if (!n) return ok({ name: ["Name is required."] }, 400);
    i.name = n;
  }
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
  if (used.length)
    return bad(
      `Used in ${used.length} recipe(s): ${used.map((r) => c.db.items.find((i) => i.id === r.food_item)?.name).join(", ")}. Remove it from those recipes first.`,
    );
  if (
    c.db.reservations.some(
      (r) => r.state === "reserved" && r.lines.some((l) => l.ingredient_id === id),
    )
  )
    return bad("Stock is held for open orders.");
  c.db.ingredients = c.db.ingredients.filter((i) => i.id !== id);
  return ok(null, 204);
});
on("POST", "/menu/api/inventory/ingredients/{id}/adjust/", (c) => {
  const i = findOr404(c.db.ingredients, (x) => x.id === +c.p[0]);
  if (!i) return bad("Not found", 404);
  const b = B(c);
  const delta = num(b.delta, NaN);
  const branch = branchParam(c);
  if (!Number.isFinite(delta) || delta === 0)
    return ok({ delta: ["Enter a quantity other than zero."] }, 400);
  if (
    ["waste", "correction", "other"].includes(b.reason) &&
    b.reason !== "correction" &&
    !String(b.note ?? "").trim() &&
    b.reason === "other"
  )
    return ok({ note: ["Add a note for 'other' adjustments."] }, 400);
  const cur = level(c.db.stock, i.id, branch);
  const next = Math.round((cur.on_hand + delta) * 1000) / 1000;
  if (next < 0)
    return bad(
      `Only ${cur.on_hand} ${i.unit} on hand at ${branchName(c.db, branch)} — can't remove ${-delta}.`,
    );
  if (next < cur.reserved)
    return bad(
      `${cur.reserved} ${i.unit} is held for open orders. You can remove at most ${Math.round((cur.on_hand - cur.reserved) * 1000) / 1000} ${i.unit}.`,
    );
  c.db.stock[stockKey(i.id, branch)] = { on_hand: next, reserved: cur.reserved };
  c.db.ledger.unshift({
    id: nextId(c.db),
    ingredient_id: i.id,
    branch_id: branch,
    delta,
    kind: "adjustment",
    reason: b.reason ?? "correction",
    note: b.note,
    user: "demo owner",
    on_hand_after: next,
    reserved_after: cur.reserved,
    created_at: nowIso(),
  });
  return ok(ingredientRow(c.db, i.id, branch));
});
on("POST", "/menu/api/inventory/ingredients/{id}/purchase/", (c) => {
  const i = findOr404(c.db.ingredients, (x) => x.id === +c.p[0]);
  if (!i) return bad("Not found", 404);
  const b = B(c);
  const qty = num(b.quantity, NaN);
  const cost = num(b.unit_cost, NaN);
  const branch = branchParam(c);
  const errors: Record<string, string[]> = {};
  if (!(qty > 0)) errors.quantity = ["Quantity must be more than zero."];
  if (!(cost >= 0)) errors.unit_cost = ["Enter the cost per unit."];
  if (Object.keys(errors).length) return ok(errors, 400);
  const cur = level(c.db.stock, i.id, branch);
  const next = Math.round((cur.on_hand + qty) * 1000) / 1000;
  c.db.stock[stockKey(i.id, branch)] = { on_hand: next, reserved: cur.reserved };
  i.unit_cost = cost;
  i.updated_at = nowIso();
  const rec = {
    id: nextId(c.db),
    ingredient_id: i.id,
    branch_id: branch,
    quantity: qty,
    unit_cost: cost,
    total_cost: Math.round(qty * cost * 100) / 100,
    supplier: b.supplier || undefined,
    invoice_no: b.invoice_no || undefined,
    purchased_at: b.purchased_at ? new Date(b.purchased_at).toISOString() : nowIso(),
  };
  c.db.purchases.unshift(rec);
  c.db.ledger.unshift({
    id: nextId(c.db),
    ingredient_id: i.id,
    branch_id: branch,
    delta: qty,
    kind: "purchase",
    reason: "restock",
    note:
      [b.supplier, b.invoice_no && `Inv ${b.invoice_no}`].filter(Boolean).join(" · ") || "Purchase",
    user: "demo owner",
    on_hand_after: next,
    reserved_after: cur.reserved,
    created_at: nowIso(),
  });
  return ok({ ...rec, ingredient_name: i.name, branch_name: branchName(c.db, branch) }, 201);
});
on("GET", "/menu/api/inventory/history/", (c) => {
  const ing = c.query.get("ingredient_id");
  const branch = c.query.get("branch");
  const kind = c.query.get("kind");
  return ok(
    c.db.ledger
      .filter(
        (e) =>
          (!ing || e.ingredient_id === +ing) &&
          (!branch || e.branch_id === +branch) &&
          (!kind || e.kind === kind),
      )
      .slice(0, 300)
      .map((e) => ledgerRow(c.db, e)),
  );
});
on("GET", "/menu/api/inventory/purchases/", (c) => {
  const ing = c.query.get("ingredient_id");
  const branch = c.query.get("branch");
  return ok(
    c.db.purchases
      .filter((p) => (!ing || p.ingredient_id === +ing) && (!branch || p.branch_id === +branch))
      .map((p) => ({
        ...p,
        ingredient_name: c.db.ingredients.find((i) => i.id === p.ingredient_id)?.name ?? "Deleted",
        branch_name: branchName(c.db, p.branch_id),
      })),
  );
});
on("GET", "/menu/api/inventory/reservations/", (c) =>
  ok(
    c.db.reservations
      .filter((r) => r.state === "reserved")
      .map((r) => {
        const o = c.db.orders.find((x) => x.id === r.order_id);
        return {
          ...r,
          order_number: o?.order_number,
          order_status: o?.status,
          branch_name: branchName(c.db, r.branch_id),
          lines: r.lines.map((l) => ({
            ...l,
            ingredient_name: c.db.ingredients.find((i) => i.id === l.ingredient_id)?.name,
            unit: c.db.ingredients.find((i) => i.id === l.ingredient_id)?.unit,
          })),
        };
      }),
  ),
);

// Recipes
const recipeOut = (db: OwnerDB, r: OwnerDB["recipes"][number], branch: number) => ({
  ...r,
  food_item_name: db.items.find((i) => i.id === r.food_item)?.name ?? "Deleted item",
  lines: r.lines.map((l) => ({
    ...l,
    inventory_item_name:
      db.ingredients.find((i) => i.id === l.inventory_item)?.name ?? "Deleted ingredient",
  })),
  cost_per_portion:
    Math.round(
      r.lines.reduce(
        (s, l) =>
          s + l.quantity * (db.ingredients.find((i) => i.id === l.inventory_item)?.unit_cost ?? 0),
        0,
      ) * 100,
    ) / 100,
  portions_available: Number.isFinite(portionsAvailable(db.stock, branch, r))
    ? portionsAvailable(db.stock, branch, r)
    : null,
});
on("GET", "/api/recipes/", (c) => {
  const b = branchParam(c);
  return ok(c.db.recipes.map((r) => recipeOut(c.db, r, b)));
});
on("PUT", "/api/recipes/{id}/", (c) => {
  const fid = +c.p[0];
  if (!c.db.items.some((i) => i.id === fid)) return bad("Menu item not found", 404);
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
  if (
    c.db.reservations.some(
      (r) =>
        r.state === "reserved" &&
        c.db.orders.find((o) => o.id === r.order_id)?.order_items.some((i) => i.food_item === fid),
    )
  ) {
    /* open orders keep the quantities they reserved; the new recipe applies to new confirmations */
  }
  const clean = lines.map((l) => {
    const ing = c.db.ingredients.find((i) => i.id === Number(l.inventory_item))!;
    return { inventory_item: ing.id, quantity: Number(l.quantity), unit: ing.unit };
  });
  let r = c.db.recipes.find((x) => x.food_item === fid);
  if (r) {
    r.lines = clean;
    r.version += 1;
    r.updated_at = nowIso();
  } else {
    r = { id: nextId(c.db), food_item: fid, lines: clean, version: 1, updated_at: nowIso() };
    c.db.recipes.push(r);
  }
  return ok(recipeOut(c.db, r, branchParam(c)));
});
on("DELETE", "/api/recipes/{id}/", (c) => {
  c.db.recipes = c.db.recipes.filter((r) => r.food_item !== +c.p[0]);
  return ok(null, 204);
});

// Branches
const branchOut = (db: OwnerDB, b: OwnerDB["branches"][number]) => ({
  ...b,
  tables: db.tables.filter((t) => t.branch_id === b.id).length,
  payment: accountFor(db, b.id),
});
on("GET", "/api/branches/", (c) => ok(c.db.branches.map((b) => branchOut(c.db, b))));
on("POST", "/api/branches/", (c) => {
  const b = B(c);
  const name = String(b.name ?? "").trim();
  if (!name) return ok({ name: ["Branch name is required."] }, 400);
  if (c.db.branches.some((x) => x.name.toLowerCase() === name.toLowerCase()))
    return ok({ name: ["A branch with this name already exists."] }, 400);
  const br = {
    id: nextId(c.db),
    name,
    city: b.city || "",
    address: b.address || "",
    phone: b.phone || "",
    is_active: b.is_active !== false,
    is_main: false,
    created_at: nowIso(),
  };
  c.db.branches.push(br);
  for (const i of c.db.ingredients) c.db.stock[stockKey(i.id, br.id)] = { on_hand: 0, reserved: 0 };
  c.db.accounts.push({
    branch_id: br.id,
    mode: "inherit",
    razorpay_key_id: "",
    key_secret: "",
    verified: false,
    verified_at: null,
    merchant_name: null,
    environment: "test",
  });
  return ok(branchOut(c.db, br), 201);
});
on("PATCH", "/api/branches/{id}/", (c) => {
  const br = findOr404(c.db.branches, (x) => x.id === +c.p[0]);
  if (!br) return bad("Not found", 404);
  const b = B(c);
  if (b.is_active === false && br.is_main) return bad("The main branch can't be switched off.");
  if (b.is_main === true) c.db.branches.forEach((x) => (x.is_main = x.id === br.id));
  Object.assign(br, { ...b, is_main: b.is_main === true ? true : br.is_main });
  return ok(branchOut(c.db, br));
});
on("DELETE", "/api/branches/{id}/", (c) => {
  const br = findOr404(c.db.branches, (x) => x.id === +c.p[0]);
  if (!br) return ok(null, 204);
  if (br.is_main) return bad("The main branch can't be deleted.");
  if (
    c.db.orders.some((o) => o.branch_id === br.id && !["completed", "cancelled"].includes(o.status))
  )
    return bad("This branch has open orders.");
  c.db.branches = c.db.branches.filter((x) => x.id !== br.id);
  return ok(null, 204);
});
on("GET", "/api/branches/{id}/menu-overrides/", (c) =>
  ok(c.db.overrides.filter((o) => o.branch === +c.p[0])),
);
on("PUT", "/api/branches/{id}/menu-overrides/", (c) => {
  const branch = +c.p[0];
  const b = B(c);
  const fid = Number(b.food_item);
  if (!c.db.items.some((i) => i.id === fid)) return bad("Menu item not found", 404);
  const price =
    b.price === null || b.price === "" || b.price === undefined ? null : Number(b.price);
  if (price !== null && !(price > 0)) return ok({ price: ["Price must be more than zero."] }, 400);
  c.db.overrides = c.db.overrides.filter((o) => !(o.branch === branch && o.food_item === fid));
  if (b.is_available === false || price !== null)
    c.db.overrides.push({
      food_item: fid,
      branch,
      is_available: b.is_available === false ? false : null,
      price,
    });
  return ok(c.db.overrides.filter((o) => o.branch === branch));
});
on("GET", "/api/branches/{id}/category-overrides/", (c) =>
  ok(c.db.categoryOverrides.filter((o) => o.branch === +c.p[0])),
);
on("PUT", "/api/branches/{id}/category-overrides/", (c) => {
  const branch = +c.p[0];
  const b = B(c);
  const cat = Number(b.category);
  c.db.categoryOverrides = c.db.categoryOverrides.filter(
    (o) => !(o.branch === branch && o.category === cat),
  );
  if (b.is_available === false)
    c.db.categoryOverrides.push({ category: cat, branch, is_available: false });
  return ok(c.db.categoryOverrides.filter((o) => o.branch === branch));
});

// Payments: parent account
const paymentOut = (db: OwnerDB) => {
  const { key_secret, ...rest } = db.payment as Record<string, unknown>;
  return { ...rest, has_key_secret: !!key_secret };
};
on("GET", "/payments/api/payment-settings/", (c) => ok(paymentOut(c.db)));
on("POST", "/payments/api/payment-settings/", (c) => {
  const b = B(c);
  if (b.razorpay_key_id !== undefined && b.razorpay_key_id !== c.db.payment.razorpay_key_id)
    Object.assign(c.db.payment, { verified: false, verified_at: null, merchant_name: null });
  if (b.razorpay_key_secret) c.db.payment.key_secret = b.razorpay_key_secret;
  const { razorpay_key_secret: _s, webhook_secret, ...rest } = b;
  void _s;
  Object.assign(c.db.payment, rest, webhook_secret ? { has_webhook_secret: true } : {}, {
    updated_at: nowIso(),
  });
  return ok(paymentOut(c.db));
});
const keyFormat = (k: string, env: string) =>
  new RegExp(`^rzp_${env === "live" ? "live" : "test"}_[A-Za-z0-9]{6,}$`).test(k);
on("POST", "/payments/api/payment-settings/verify/", (c) => {
  const p = c.db.payment;
  const k = String(p.razorpay_key_id ?? "");
  if (!keyFormat(k, String(p.environment)) || String(p.key_secret ?? "").length < 8)
    return ok(
      {
        verified: false,
        message: `Key ID must look like rzp_${p.environment === "live" ? "live" : "test"}_XXXXXX and the secret must be saved. (Demo check — Razorpay is not contacted.)`,
      },
      400,
    );
  Object.assign(p, {
    verified: true,
    verified_at: nowIso(),
    merchant_name: p.merchant_name || `${c.db.restaurant.name} (demo merchant)`,
  });
  return ok({
    success: true,
    verified: true,
    merchant_name: p.merchant_name,
    merchant_email: p.merchant_email,
    message: "Demo check passed (format only).",
  });
});
on("GET", "/api/payment-settings/incentive/", (c) => ok(c.db.incentive));
on("PUT", "/api/payment-settings/incentive/", (c) => {
  c.db.incentive = B(c);
  return ok(c.db.incentive);
});

// Payments: branch accounts, routing, reconciliation
const accountOut = (db: OwnerDB, a: OwnerDB["accounts"][number]) => {
  const eff = accountFor(db, a.branch_id);
  return {
    branch_id: a.branch_id,
    branch_name: branchName(db, a.branch_id),
    mode: a.mode,
    razorpay_key_id: a.razorpay_key_id,
    has_key_secret: !!a.key_secret,
    verified: a.verified,
    verified_at: a.verified_at,
    merchant_name: a.merchant_name,
    environment: a.environment,
    routes_to: eff,
  };
};
on("GET", "/api/branches/payment-accounts/", (c) =>
  ok(
    c.db.accounts
      .filter((a) => c.db.branches.some((b) => b.id === a.branch_id))
      .map((a) => accountOut(c.db, a)),
  ),
);
on("PUT", "/api/branches/{id}/payment-account/", (c) => {
  const a = findOr404(c.db.accounts, (x) => x.branch_id === +c.p[0]);
  if (!a) return bad("Branch not found", 404);
  const b = B(c);
  if (b.mode === "inherit") {
    a.mode = "inherit";
    return ok(accountOut(c.db, a));
  }
  const key = String(b.razorpay_key_id ?? a.razorpay_key_id).trim();
  if (!key) return ok({ razorpay_key_id: ["Enter the branch's Razorpay Key ID."] }, 400);
  if (key !== a.razorpay_key_id || b.razorpay_key_secret)
    Object.assign(a, { verified: false, verified_at: null, merchant_name: null });
  a.mode = "own";
  a.razorpay_key_id = key;
  a.environment = b.environment === "live" ? "live" : "test";
  if (b.razorpay_key_secret) a.key_secret = String(b.razorpay_key_secret);
  if (!a.key_secret) return ok({ razorpay_key_secret: ["Enter the Key Secret."] }, 400);
  return ok(accountOut(c.db, a));
});
on("POST", "/api/branches/{id}/payment-account/verify/", (c) => {
  const a = findOr404(c.db.accounts, (x) => x.branch_id === +c.p[0]);
  if (!a) return bad("Branch not found", 404);
  if (a.mode !== "own") return bad("This branch uses the parent account — nothing to verify.");
  if (!keyFormat(a.razorpay_key_id, a.environment) || a.key_secret.length < 8)
    return ok(
      {
        verified: false,
        message: `Key ID must look like rzp_${a.environment}_XXXXXX and the secret must be at least 8 characters. (Demo check — Razorpay is not contacted.)`,
      },
      400,
    );
  Object.assign(a, {
    verified: true,
    verified_at: nowIso(),
    merchant_name: `${branchName(c.db, a.branch_id)} (demo merchant)`,
  });
  return ok({
    verified: true,
    ...accountOut(c.db, a),
    message: "Demo check passed (format only).",
  });
});
on("GET", "/api/payments/reconciliation/", (c) => {
  const branch = c.query.get("branch");
  const rows = c.db.orders
    .filter(
      (o) =>
        o.payment_method === "online" &&
        o.status !== "cancelled" &&
        (!branch || o.branch_id === +branch),
    )
    .map((o) => ({
      order_id: o.id,
      order_number: o.order_number,
      branch_id: o.branch_id,
      branch_name: branchName(c.db, o.branch_id),
      amount: o.total_price,
      account: o.payment_account,
      expected_account: accountFor(c.db, o.branch_id).key_id,
      razorpay_payment_id: o.razorpay_payment_id,
      settlement_status: o.settlement_status,
      created_at: o.created_at,
    }));
  const byAccount = new Map<string, { account: string; amount: number; count: number }>();
  rows.forEach((r) => {
    const x = byAccount.get(r.account) ?? { account: r.account, amount: 0, count: 0 };
    x.amount += r.amount;
    x.count += 1;
    byAccount.set(r.account, x);
  });
  return ok({
    rows,
    summary: {
      total: rows.reduce((s, r) => s + r.amount, 0),
      settled: rows.filter((r) => r.settlement_status === "settled").length,
      pending: rows.filter((r) => r.settlement_status === "pending").length,
      mismatch: rows.filter((r) => r.settlement_status === "mismatch").length,
      by_account: [...byAccount.values()],
    },
  });
});
on("POST", "/api/payments/reconciliation/run/", (c) => {
  // Demo settlement: payments older than 1 minute settle; anything paid into the wrong account is flagged.
  let changed = 0;
  c.db.orders
    .filter((o) => o.payment_method === "online" && o.settlement_status === "pending")
    .forEach((o) => {
      if (Date.now() - Date.parse(o.created_at) < 60_000) return;
      o.settlement_status =
        o.payment_account === accountFor(c.db, o.branch_id).key_id ? "settled" : "mismatch";
      changed++;
    });
  return ok({ updated: changed });
});
on("POST", "/api/payments/reconciliation/{id}/resolve/", (c) => {
  const o = c.db.orders.find((x) => x.id === +c.p[0]);
  if (!o) return bad("Not found", 404);
  o.settlement_status = "settled";
  return ok({ success: true });
});
on("GET", "/payments/payments/history/", (c) => {
  const payments = inScope(c, c.db.orders, (o) => o.branch_id)
    .filter((o) => o.payment_status === "paid")
    .map((o) => ({
      id: o.id,
      order: o.id,
      transaction_id: o.razorpay_payment_id ?? `cash-${o.id}`,
      amount: o.total_price,
      currency: "INR",
      status: "captured",
      gateway: o.payment_method === "online" ? "razorpay" : "cash",
      method: o.payment_method,
      customer_name: o.customer_name,
      created_at: o.created_at,
      razorpay_payment_id: o.razorpay_payment_id,
      branch_name: branchName(c.db, o.branch_id),
      account: o.payment_account,
    }));
  return ok({ success: true, count: payments.length, payments });
});
on("GET", "/payments/payments/{id}/", (c) => {
  const o = c.db.orders.find((x) => x.id === +c.p[0]);
  if (!o) return bad("Not found", 404);
  return ok({
    payment: {
      id: o.id,
      order: o.id,
      transaction_id: o.razorpay_payment_id,
      amount: o.total_price,
      currency: "INR",
      status: "captured",
      gateway: "razorpay",
      method: o.payment_method,
      customer_name: o.customer_name,
      created_at: o.created_at,
    },
    refunds: [],
    receipt: o.payment_status === "paid" ? invoiceOut(c.db, o) : null,
    audit_logs: [],
  });
});
/** A branded invoice: the restaurant's own name, logo and tax numbers with the branch that served the order. */
function invoiceOut(db: OwnerDB, o: DOrder) {
  const br = db.branches.find((b) => b.id === o.branch_id);
  const r = db.restaurant;
  const delivery = Math.max(0, Math.round((o.total_price - o.subtotal + o.discount_amount - o.tip_amount) * 100) / 100);
  const sent = (ch: string) => (db.notify?.outbox.some((m) => m.order_id === o.id && m.channel === ch && m.event === "receipt") ? "sent" : "not sent");
  return {
    id: o.id, order: o.id, order_id: o.id, order_number: o.order_number,
    receipt_number: `INV-${o.order_number}`, invoice_number: `INV-${o.order_number}`,
    invoice_date: o.created_at, generated_at: o.created_at, created_at: o.created_at,
    customer_name: o.customer_name, customer_phone: o.customer_phone, customer_email: o.customer_email, customer_address: o.customer_address ?? null,
    order_type: o.order_type, table_number: o.table_number || null,
    restaurant: { name: r.name, logo: r.logo ?? null, phone: r.phone ?? "", email: r.email ?? "", gstin: r.gstin ?? "", fssai_license: r.fssai_license ?? "" },
    branch: { id: o.branch_id, name: br?.name ?? "", address: br?.address ?? String(r.address ?? ""), phone: br?.phone ?? String(r.phone ?? "") },
    items: o.order_items.map((i) => ({ name: i.food_item_name, quantity: i.quantity, unit_price: i.price, addons: i.selected_addons.map((a) => a.name), line_total: (i.price + i.selected_addons.reduce((s, a) => s + a.price, 0)) * i.quantity })),
    subtotal: o.subtotal, discount: o.discount_amount, coupon_code: o.coupon_code ?? null, tax: 0, tax_enabled: !!r.tax_enabled, delivery_fee: delivery, tip: o.tip_amount,
    total: o.total_price, currency: "INR",
    payment_method: o.payment_method, payment_status: o.payment_status, payment_reference: o.razorpay_payment_id ?? null,
    download_count: 0, printed: false, email_status: sent("email"), whatsapp_status: sent("whatsapp"),
  };
}
on("GET", "/payments/receipt/{id}/", (c) => {
  const o = c.db.orders.find((x) => x.id === +c.p[0]);
  if (!o || (c.scope !== null && o.branch_id !== c.scope)) return bad("Not found", 404);
  return ok(invoiceOut(c.db, o));
});
on("POST", "/payments/orders/{id}/receipt/{s}/", (c) => {
  const o = c.db.orders.find((x) => x.id === +c.p[0]);
  if (!o) return bad("Not found", 404);
  const ch = c.p[1] === "email" ? "email" : c.p[1] === "whatsapp" ? "whatsapp" : null;
  if (!ch) return bad("Not found", 404);
  const to = String((ch === "email" ? (B(c).email ?? o.customer_email) : (B(c).phone ?? o.customer_phone)) ?? "").trim();
  if (!to) return bad(`This order has no ${ch === "email" ? "email address" : "phone number"} to send the receipt to.`);
  const brand = String(c.db.restaurant.name);
  const msg: DOutboxMessage = {
    id: nextId(c.db), channel: ch, to, event: "receipt", order_id: o.id, branch_id: o.branch_id, status: "delivered", created_at: nowIso(),
    subject: `Your receipt INV-${o.order_number} · ${brand} (${branchName(c.db, o.branch_id)})`,
    body: `${ch === "whatsapp" ? `*${brand}*` : brand} · ${branchName(c.db, o.branch_id)}\nReceipt INV-${o.order_number}\nTotal paid: ₹${o.total_price}\nThank you for ordering with us.`,
  };
  notifyState(c.db).outbox.unshift(msg);
  return ok({ success: true, delivery: msg });
});

// Coupons & offers
on("GET", "/api/coupons/", (c) => ok({ coupons: c.db.coupons.map(couponOut) }));
const couponFields = (b: Record<string, any>): Partial<DCoupon> => {
  const out: Partial<DCoupon> = {};
  for (const k of [
    "code",
    "description",
    "discount_type",
    "valid_from",
    "valid_until",
    "applicable_days",
    "is_active",
    "show_on_menu",
    "audience",
  ] as const)
    if (b[k] !== undefined) (out as any)[k] = b[k];
  if (b.code !== undefined) out.code = String(b.code).trim().toUpperCase();
  for (const k of ["value", "minimum_order_amount"] as const)
    if (b[k] !== undefined) out[k] = num(b[k]);
  for (const k of ["maximum_discount", "usage_limit", "per_user_limit"] as const)
    if (b[k] !== undefined) out[k] = b[k] === null || b[k] === "" ? null : num(b[k]);
  if (Array.isArray(b.customer_emails))
    out.customer_emails = b.customer_emails
      .map((e: string) => String(e).trim().toLowerCase())
      .filter(Boolean);
  return out;
};
const couponErrors = (db: OwnerDB, c: Partial<DCoupon>, id?: number) => {
  const e: Record<string, string[]> = {};
  if (!c.code || !/^[A-Z0-9_-]{3,20}$/.test(c.code)) e.code = ["Use 3–20 letters or numbers."];
  else if (db.coupons.some((x) => x.code === c.code && x.id !== id))
    e.code = ["This code already exists."];
  if (c.discount_type === "percent" && !((c.value ?? 0) > 0 && (c.value ?? 0) <= 100))
    e.value = ["Percent must be between 1 and 100."];
  if (c.discount_type === "fixed" && !((c.value ?? 0) > 0)) e.value = ["Enter an amount."];
  if (c.audience === "selected" && !(c.customer_emails ?? []).length)
    e.customer_emails = ["Pick at least one customer."];
  if (c.valid_from && c.valid_until && Date.parse(c.valid_until) <= Date.parse(c.valid_from))
    e.valid_until = ["End must be after start."];
  return Object.keys(e).length ? e : null;
};
on("POST", "/api/coupons/", (c) => {
  const f = {
    show_on_menu: true,
    audience: "everyone" as const,
    customer_emails: [],
    is_active: true,
    applicable_days: [0, 1, 2, 3, 4, 5, 6],
    minimum_order_amount: 0,
    maximum_discount: null,
    usage_limit: null,
    per_user_limit: null,
    valid_from: null,
    valid_until: null,
    description: "",
    ...couponFields(B(c)),
  };
  const e = couponErrors(c.db, f);
  if (e) return ok(e, 400);
  const coupon = { ...f, id: nextId(c.db), used_count: 0 } as DCoupon;
  c.db.coupons.push(coupon);
  return ok({ coupon }, 201);
});
on("PATCH", "/api/coupons/{id}/", (c) => {
  const x = findOr404(c.db.coupons, (k) => k.id === +c.p[0]);
  if (!x) return bad("Not found", 404);
  const merged = { ...x, ...couponFields(B(c)) };
  const e = couponErrors(c.db, merged, x.id);
  if (e) return ok(e, 400);
  Object.assign(x, merged);
  return ok({ coupon: x });
});
on("DELETE", "/api/coupons/{id}/", (c) => {
  const x = c.db.coupons.find((k) => k.id === +c.p[0]);
  if (x) x.is_active = false;
  return ok(null, 204);
});
on("POST", `/api/restaurants/${DEMO_OWNER_RESTAURANT_ID}/coupons/validate/`, (c) => {
  const b = B(c);
  const v = validateCoupon(c.db, String(b.code ?? ""), num(b.order_amount), c.email, b.items ?? []);
  return "error" in v
    ? bad(v.error!)
    : ok({ valid: true, discount_amount: v.discount, code: v.coupon.code });
});
on("GET", `/api/public/restaurants/${DEMO_OWNER_RESTAURANT_ID}/offers/`, (c) =>
  ok(visibleOffers(c.db, c.email)),
);
// Discovery restaurants other than the demo owner's have no offers.
on("GET", "/api/public/restaurants/{id}/offers/", () => ok({ offers: [], locked_count: 0 }));

// Reviews (owner)
const reviewOut = (db: OwnerDB, r: Record<string, unknown>) => ({ ...r, branch_name: r.branch_id ? branchName(db, Number(r.branch_id)) : null });
on("GET", "/api/reviews/", (c) => {
  const status = c.query.get("status");
  const r = inScope(c, c.db.reviews, (x) => Number(x.branch_id)).filter(
    (x) => !status || (status === "hidden" ? x.is_published === false : x.is_published !== false),
  ) as { rating: number }[];
  return ok({
    reviews: r.map((x) => reviewOut(c.db, x)),
    average_rating: r.length ? r.reduce((s, x) => s + x.rating, 0) / r.length : 0,
    total_reviews: r.length,
  });
});
on("PATCH", "/api/reviews/{id}/", (c) => {
  const r = c.db.reviews.find((x) => x.id === +c.p[0]);
  if (!r || (c.scope !== null && Number(r.branch_id) !== c.scope)) return bad("Not found", 404);
  const b = B(c);
  if (b.owner_response !== undefined) r.owner_response = String(b.owner_response);
  if (b.is_published !== undefined) r.is_published = !!b.is_published;
  return ok({ review: reviewOut(c.db, r) });
});
/** Diners: published reviews of ONE branch, the branch whose menu they are on (main branch when none is named). */
on("GET", `/api/restaurants/${DEMO_OWNER_RESTAURANT_ID}/reviews/`, (c) => {
  const asked = num(c.query.get("branch"), NaN);
  const branch = c.db.branches.some((b) => b.id === asked) ? asked : mainBranch(c.db).id;
  const rows = c.db.reviews.filter((r) => Number(r.branch_id) === branch && r.is_published !== false) as { rating: number }[];
  return ok({
    count: rows.length,
    average_rating: rows.length ? rows.reduce((s, x) => s + x.rating, 0) / rows.length : 0,
    branch_id: branch,
    branch_name: branchName(c.db, branch),
    reviews: rows,
  });
});

// Marketing
const customerOut = (x: OwnerDB["customers"][number]) => {
  const { unsubscribe_token: _t, ...rest } = x;
  void _t;
  return { ...rest, can_email: x.marketing_opt_in && !x.unsubscribed_at };
};
const audienceOf = (db: OwnerDB, audience: string, emails: string[] = []) => {
  const pool =
    audience === "selected"
      ? db.customers.filter((x) =>
          emails.map((e) => e.toLowerCase()).includes(x.email.toLowerCase()),
        )
      : audience === "recent"
        ? db.customers.filter(
            (x) => x.last_order_at && Date.now() - Date.parse(x.last_order_at) < 30 * 864e5,
          )
        : db.customers;
  const ok_ = pool.filter((x) => x.marketing_opt_in && !x.unsubscribed_at);
  return {
    recipients: ok_.map((x) => x.email),
    skipped: pool.length - ok_.length,
    skipped_reasons: pool
      .filter((x) => !ok_.includes(x))
      .map((x) => ({ email: x.email, reason: x.unsubscribed_at ? "unsubscribed" : "no consent" })),
  };
};
on("GET", "/api/marketing/customers/", (c) => ok(c.db.customers.map(customerOut)));
on("POST", "/api/marketing/campaigns/preview/", (c) =>
  ok(audienceOf(c.db, String(B(c).audience ?? "all_opted_in"), B(c).customer_emails)),
);
on("GET", "/api/marketing/campaigns/", (c) => ok([...c.db.campaigns].reverse()));
const campaignErrors = (b: Record<string, any>) => {
  const e: Record<string, string[]> = {};
  if (!String(b.name ?? "").trim()) e.name = ["Give the campaign a name."];
  if (!String(b.subject ?? "").trim()) e.subject = ["Subject is required."];
  if (String(b.body ?? "").trim().length < 10) e.body = ["Write at least a short message."];
  if (b.audience === "selected" && !(b.customer_emails ?? []).length)
    e.customer_emails = ["Pick at least one customer."];
  return Object.keys(e).length ? e : null;
};
on("POST", "/api/marketing/campaigns/", (c) => {
  const b = B(c);
  const e = campaignErrors(b);
  if (e) return ok(e, 400);
  const cam = {
    id: nextId(c.db),
    name: b.name,
    subject: b.subject,
    body: b.body,
    audience: b.audience ?? "all_opted_in",
    customer_emails: b.customer_emails ?? [],
    coupon_id: b.coupon_id ?? null,
    status: "draft" as const,
    sent_at: null,
    recipients: [],
    skipped: 0,
    created_at: nowIso(),
  };
  c.db.campaigns.push(cam);
  return ok(cam, 201);
});
on("PATCH", "/api/marketing/campaigns/{id}/", (c) => {
  const cam = c.db.campaigns.find((x) => x.id === +c.p[0]);
  if (!cam) return bad("Not found", 404);
  if (cam.status === "sent") return bad("Sent campaigns can't be edited.");
  const merged = { ...cam, ...B(c) };
  const e = campaignErrors(merged);
  if (e) return ok(e, 400);
  Object.assign(cam, merged);
  return ok(cam);
});
on("DELETE", "/api/marketing/campaigns/{id}/", (c) => {
  c.db.campaigns = c.db.campaigns.filter((x) => x.id !== +c.p[0]);
  return ok(null, 204);
});
on("POST", "/api/marketing/campaigns/{id}/send/", (c) => {
  const cam = c.db.campaigns.find((x) => x.id === +c.p[0]);
  if (!cam) return bad("Not found", 404);
  if (cam.status === "sent") return bad("Already sent.");
  const a = audienceOf(c.db, cam.audience, cam.customer_emails);
  if (!a.recipients.length) return bad("No one in this audience has agreed to marketing emails.");
  if (cam.coupon_id) {
    const cp = c.db.coupons.find((x) => x.id === cam.coupon_id);
    if (cp && cp.audience === "selected")
      cp.customer_emails = Array.from(new Set([...cp.customer_emails, ...a.recipients]));
  }
  Object.assign(cam, {
    status: "sent",
    sent_at: nowIso(),
    recipients: a.recipients,
    skipped: a.skipped,
  });
  return ok({ ...cam, demo_note: "Demo: no real emails were sent." });
});
on("GET", "/api/marketing/unsubscribe/{s}/", (c) => {
  const x = c.db.customers.find((k) => k.unsubscribe_token === c.p[0]);
  return x
    ? ok({ email: x.email, restaurant: c.db.restaurant.name, unsubscribed: !!x.unsubscribed_at })
    : bad("This unsubscribe link isn't valid.", 400);
});
on("POST", "/api/marketing/unsubscribe/{s}/", (c) => {
  const x = c.db.customers.find((k) => k.unsubscribe_token === c.p[0]);
  if (!x) return bad("This unsubscribe link isn't valid.", 400);
  x.unsubscribed_at = nowIso();
  x.marketing_opt_in = false;
  return ok({ email: x.email, unsubscribed: true });
});
on("GET", "/api/marketing/unsubscribe-link/{s}/", (c) => {
  const x = c.db.customers.find(
    (k) => k.email.toLowerCase() === decodeURIComponent(c.p[0]).toLowerCase(),
  );
  return x
    ? ok({ url: `${location.origin}/unsubscribe/${x.unsubscribe_token}` })
    : bad("Not found", 404);
});
on("POST", "/api/marketing/consent/", (c) => {
  // Called when a diner changes the marketing switch on their profile.
  const b = B(c);
  const email = c.email ?? String(b.email ?? "");
  if (!email) return bad("Sign in first.", 401);
  let x = c.db.customers.find((k) => k.email.toLowerCase() === email.toLowerCase());
  if (!x) {
    x = {
      id: nextId(c.db),
      name: b.name ?? email.split("@")[0],
      email,
      phone: "",
      marketing_opt_in: false,
      unsubscribed_at: null,
      orders: 0,
      spend: 0,
      last_order_at: null,
      unsubscribe_token: `u-${nextId(c.db)}`,
    };
    c.db.customers.push(x);
  }
  x.marketing_opt_in = !!b.marketing_opt_in;
  x.unsubscribed_at = b.marketing_opt_in ? null : (x.unsubscribed_at ?? nowIso());
  return ok(customerOut(x));
});

// Staff
const staffOut = (s: OwnerDB["staff"][number], db?: OwnerDB) => ({
  ...s,
  // Secrets are write-only: the list says whether one is set, never what it is.
  pin: undefined,
  password: undefined,
  has_pin: !!s.pin,
  has_password: !!s.password,
  branch_name: db && s.branch_id ? branchName(db, s.branch_id) : null,
  full_name: `${s.first_name} ${s.last_name}`.trim(),
  name: `${s.first_name} ${s.last_name}`.trim(),
  profile_photo: s.photo,
});
const staffFields = (b: Record<string, any>) => {
  const out: Record<string, unknown> = {};
  for (const k of [
    "first_name",
    "last_name",
    "employee_id",
    "phone",
    "country_code",
    "email",
    "designation",
    "role",
  ])
    if (b[k] !== undefined) out[k] = String(b[k]);
  if (b.is_active !== undefined) out.is_active = b.is_active === true || b.is_active === "true";
  if (b.photo !== undefined) out.photo = b.photo || null;
  if (b.profile_photo !== undefined) out.photo = b.profile_photo || null;
  if (b.branch !== undefined || b.branch_id !== undefined) {
    const v = b.branch ?? b.branch_id;
    out.branch_id = v === null || v === "" || v === "all" ? null : Number(v);
  }
  if (b.pin !== undefined && b.pin !== "") out.pin = String(b.pin);
  if (b.password !== undefined && b.password !== "") out.password = String(b.password);
  return out;
};
/** Sign-in rules: a 4-digit PIN or a password of 8+ characters; phone and employee ID must be unique. */
function staffIssues(db: OwnerDB, f: Record<string, any>, selfId?: number): Record<string, string[]> | null {
  const e: Record<string, string[]> = {};
  if (f.pin !== undefined && !/^\d{4}$/.test(f.pin)) e.pin = ["The quick-access PIN must be exactly 4 digits."];
  if (f.password !== undefined && String(f.password).length < 8) e.password = ["The password must be at least 8 characters."];
  if (f.branch_id !== undefined && f.branch_id !== null && !db.branches.some((b) => b.id === f.branch_id)) e.branch = ["Choose one of your branches."];
  if (f.employee_id && db.staff.some((s) => s.id !== selfId && s.employee_id.toLowerCase() === String(f.employee_id).toLowerCase())) e.employee_id = ["Another staff member already uses this employee ID."];
  if (f.phone && db.staff.some((s) => s.id !== selfId && digits(s.phone) === digits(f.phone))) e.phone = ["Another staff member already uses this phone number."];
  return Object.keys(e).length ? { ...e, detail: Object.values(e)[0] as unknown as string[] } : null;
}
on("GET", "/api/staff/", (c) => ok(inScope(c, c.db.staff, (s) => s.branch_id ?? c.scope).map((s) => staffOut(s, c.db))));
on("GET", "/api/staff/me/", (c) => {
  const a = c.actor;
  if (!a || a.kind === "owner") return ok({ id: 1, name: "Demo owner", role: "owner", restaurant_id: DEMO_OWNER_RESTAURANT_ID, branch_id: null, branch_name: null });
  return ok({
    id: a.id, name: a.name, role: a.kind === "rider" ? "delivery" : a.role, restaurant_id: DEMO_OWNER_RESTAURANT_ID,
    branch_id: a.branch_id, branch_name: a.branch_id ? branchName(c.db, a.branch_id) : null,
  });
});
on("POST", "/api/staff/create/", (c) => {
  const f = staffFields(B(c)) as Partial<OwnerDB["staff"][number]>;
  if (!f.first_name?.trim()) return ok({ first_name: ["First name is required."] }, 400);
  if (f.photo && String(f.photo).length > 2_800_000)
    return ok({ photo: ["Photo must be under 2 MB."] }, 400);
  const issues = staffIssues(c.db, f);
  if (issues) return ok({ ...issues, detail: (issues.detail as unknown as string[])[0] }, 400);
  if (f.branch_id === undefined) f.branch_id = c.scope ?? mainBranch(c.db).id;
  const s = {
    id: nextId(c.db),
    first_name: "",
    last_name: "",
    employee_id: `EMP${String(c.db.staff.length + 1).padStart(3, "0")}`,
    phone: "",
    country_code: "+91",
    email: "",
    designation: "",
    role: "waiter",
    is_active: true,
    shift_status: "off_shift",
    photo: null,
    created_at: nowIso(),
    ...f,
  } as OwnerDB["staff"][number];
  c.db.staff.push(s);
  return ok(staffOut(s, c.db), 201);
});
on("PATCH", "/api/staff/{id}/update/", (c) => {
  const s = c.db.staff.find((x) => x.id === +c.p[0]);
  if (!s) return bad("Not found", 404);
  const f = staffFields(B(c));
  const issues = staffIssues(c.db, f, s.id);
  if (issues) return ok({ ...issues, detail: (issues.detail as unknown as string[])[0] }, 400);
  Object.assign(s, f);
  return ok(staffOut(s, c.db));
});
on("DELETE", "/api/staff/{id}/delete/", (c) => {
  c.db.staff = c.db.staff.filter((x) => x.id !== +c.p[0]);
  return ok({ success: true });
});
on("PATCH", "/api/staff/{id}/shift/", (c) => {
  const s = c.db.staff.find((x) => x.id === +c.p[0]);
  if (!s) return bad("Not found", 404);
  s.shift_status =
    {
      clock_in: "on_shift",
      clock_out: "off_shift",
      start_break: "on_break",
      end_break: "on_shift",
    }[String(B(c).action)] ?? s.shift_status;
  return ok(staffOut(s));
});
on("PATCH", "/api/staff/{id}/role/", (c) => {
  const s = c.db.staff.find((x) => x.id === +c.p[0]);
  if (!s) return bad("Not found", 404);
  s.role = String(B(c).role);
  return ok(staffOut(s));
});
on("GET", "/staff/attendance/", () => ok([]));
on("GET", "/staff/breaks/", () => ok([]));

// Delivery partners & assignment
const partnerOut = (p: OwnerDB["partners"][number], db: OwnerDB) => ({
  ...p,
  pin: undefined,
  has_pin: !!p.pin,
  branch_name: p.branch_id ? branchName(db, p.branch_id) : null,
  full_name: `${p.first_name} ${p.last_name}`.trim(),
  active_orders: db.orders
    .filter((o) => o.delivery_partner === p.id && !["completed", "cancelled"].includes(o.status))
    .map((o) => o.order_number),
});
const partnerFields = (b: Record<string, any>) => {
  const out: Record<string, unknown> = {};
  for (const k of ["first_name", "last_name", "phone", "email", "vehicle_type", "vehicle_number"])
    if (b[k] !== undefined) out[k] = String(b[k]);
  if (b.profile_photo !== undefined) out.profile_photo = b.profile_photo || null;
  if (b.branch !== undefined && b.branch !== "") out.branch_id = b.branch === null ? null : Number(b.branch);
  if (b.pin !== undefined && b.pin !== "") out.pin = String(b.pin);
  return out;
};
on("GET", "/api/delivery-partners/", (c) =>
  ok({ success: true, delivery_partners: inScope(c, c.db.partners, (p) => p.branch_id ?? c.scope).map((p) => partnerOut(p, c.db)) }),
);
on("GET", "/api/delivery-partners/{id}/", (c) => {
  const p = c.db.partners.find((x) => x.id === +c.p[0]);
  return p ? ok({ delivery_partner: partnerOut(p, c.db) }) : bad("Not found", 404);
});
on("POST", "/api/delivery-partners/", (c) => {
  const f = partnerFields(B(c)) as Partial<OwnerDB["partners"][number]>;
  const e: Record<string, string[]> = {};
  if (!f.first_name?.trim()) e.first_name = ["First name is required."];
  if (!/^\+?[\d\s-]{8,15}$/.test(f.phone ?? "")) e.phone = ["Enter a valid phone number."];
  else if (
    c.db.partners.some((p) => p.phone.replace(/\D/g, "") === (f.phone ?? "").replace(/\D/g, ""))
  )
    e.phone = ["A partner with this phone already exists."];
  if (f.pin !== undefined && !/^\d{4}$/.test(f.pin)) e.pin = ["The sign-in PIN must be exactly 4 digits."];
  if (Object.keys(e).length) return ok({ ...e, detail: Object.values(e)[0]![0] }, 400);
  if (f.branch_id === undefined) f.branch_id = c.scope ?? mainBranch(c.db).id;
  const p = {
    id: nextId(c.db),
    first_name: "",
    last_name: "",
    phone: "",
    email: "",
    vehicle_type: "bike",
    vehicle_number: "",
    is_active: true,
    is_available: true,
    latitude: null,
    longitude: null,
    last_location_update: null,
    profile_photo: null,
    ...f,
  } as OwnerDB["partners"][number];
  c.db.partners.push(p);
  return ok({ success: true, delivery_partner: partnerOut(p, c.db) }, 201);
});
on("PATCH", "/api/delivery-partners/{id}/", (c) => {
  const p = c.db.partners.find((x) => x.id === +c.p[0]);
  if (!p) return bad("Not found", 404);
  const pf = partnerFields(B(c));
  if (pf.pin !== undefined && !/^\d{4}$/.test(String(pf.pin))) return ok({ pin: ["The sign-in PIN must be exactly 4 digits."], detail: "The sign-in PIN must be exactly 4 digits." }, 400);
  Object.assign(p, pf);
  return ok({ delivery_partner: partnerOut(p, c.db) });
});
on("DELETE", "/api/delivery-partners/{id}/", (c) => {
  if (
    c.db.orders.some(
      (o) => o.delivery_partner === +c.p[0] && !["completed", "cancelled"].includes(o.status),
    )
  )
    return bad("This partner has an active delivery. Reassign it first.");
  c.db.partners = c.db.partners.filter((x) => x.id !== +c.p[0]);
  return ok(null, 204);
});
on("POST", "/api/delivery-partners/{id}/availability/", (c) => {
  const p = c.db.partners.find((x) => x.id === +c.p[0]);
  if (!p) return bad("Not found", 404);
  p.is_available = !!B(c).is_available;
  return ok({ success: true });
});
on("POST", "/api/delivery-partners/{id}/location/", (c) => {
  const p = c.db.partners.find((x) => x.id === +c.p[0]);
  if (!p) return bad("Not found", 404);
  Object.assign(p, {
    latitude: num(B(c).latitude),
    longitude: num(B(c).longitude),
    last_location_update: nowIso(),
  });
  return ok({ success: true });
});
on("POST", "/api/orders/{id}/assign-partner/", (c) => {
  const o = c.db.orders.find((x) => x.id === +c.p[0]);
  if (!o) return bad("Order not found", 404);
  const p = c.db.partners.find((x) => x.id === Number(B(c).delivery_partner));
  if (!p) return bad("Delivery partner not found", 404);
  if (o.order_type !== "delivery") return bad("Only delivery orders can have a delivery partner.");
  if (["completed", "cancelled"].includes(o.status))
    return bad(`This order is already ${o.status}.`);
  if (o.delivery_partner)
    return bad("This order already has a partner. Remove the assignment first.");
  if (!p.is_active || !p.is_available) return bad(`${p.first_name} isn't available right now.`);
  o.delivery_partner = p.id;
  o.assigned_at = nowIso();
  p.is_available = false;
  syncDemoDispatch(o);
  return ok({ success: true, order: orderOut(c.db, o) });
});
on("POST", "/api/orders/{id}/unassign-partner/", (c) => {
  const o = c.db.orders.find((x) => x.id === +c.p[0]);
  if (!o) return bad("Order not found", 404);
  if (!o.delivery_partner) return bad("No partner is assigned to this order.");
  const p = c.db.partners.find((x) => x.id === o.delivery_partner);
  if (p) p.is_available = true;
  o.delivery_partner = null;
  o.assigned_at = null;
  return ok({ success: true, order: orderOut(c.db, o) });
});

/** Branch that served a demo-restaurant order, so a diner's review lands on (and is checked against) that branch. */
export function demoOrderBranch(orderId: number): { id: number; name: string } | null {
  if (!isOwnerDemoOrder(orderId)) return null;
  const db = loadDB();
  const o = db.orders.find((x) => x.id === orderId);
  return o ? { id: o.branch_id, name: branchName(db, o.branch_id) } : null;
}
/** Stores a diner's verified review against the branch of the order it reviews. */
export function recordDemoReview(orderId: number, body: { rating: number; comment: string }, name?: string) {
  const db = loadDB();
  const o = db.orders.find((x) => x.id === orderId);
  if (!o || db.reviews.some((r) => Number(r.order_id) === orderId)) return;
  db.reviews.unshift({ id: nextId(db), customer_name: name || o.customer_name || "Diner", rating: body.rating, comment: body.comment, owner_response: "", created_at: nowIso(), is_published: true, order_id: orderId, branch_id: o.branch_id });
  saveDB(db);
}

// ─── Dispatch ───────────────────────────────────────────────────────────────
export async function handleOwnerDemo(req: DemoRequest): Promise<DemoResponse | null> {
  const subscriptionResponse = handleSubscription(req);
  if (subscriptionResponse) return subscriptionResponse;
  if (req.method === "POST") {
    const resource = (
      {
        "/menu/api/items/": "menu_items",
        "/menu/api/tables/": "tables",
        "/api/branches/": "branches",
        "/api/staff/create/": "staff",
        "/api/marketing/campaigns/": "marketing",
      } as const
    )[req.path];
    if (resource) {
      const issue = checkCreation(resource);
      if (issue) return bad(issue, 403);
    }
  }
  if (req.method !== "GET" && !req.path.startsWith("/subscription/")) {
    const feature = req.path.startsWith("/api/marketing/campaigns/")
      ? "marketing"
      : req.path.startsWith("/api/branches/")
        ? "branches"
        : req.path.startsWith("/api/recipes/")
          ? "recipes"
          : req.path.startsWith("/menu/api/inventory/")
            ? "inventory"
            : req.path.startsWith("/kds/")
              ? "kitchen"
              : null;
    if (feature && !hasFeature(loadSubscription(), feature))
      return bad(
        "Your plan does not include this feature. Upgrade to continue. Existing data is preserved.",
        403,
      );
    const body = (req.body ?? {}) as Record<string, unknown>;
    const uploadBytes = [body.image, body.photo, body.profile_photo, body.logo, body.cover_image]
      .filter((v) => typeof v === "string" && v.startsWith("data:"))
      .reduce<number>((total, v) => total + String(v).length * 0.75, 0);
    if (uploadBytes > 0) {
      const issue = checkCreation("storage", uploadBytes / 1024 / 1024);
      if (issue) return bad(issue, 403);
    }
  }
  const db = loadDB();
  const actor = actorFromAuth(db, req.auth);
  // Staff and riders are locked to their own branch whatever the request asks for.
  if (actor && actor.kind !== "owner" && actor.branch_id) req.query.set("branch", String(actor.branch_id));
  if (actor && actor.kind !== "owner" && req.method !== "GET") {
    const allowed = actor.kind === "rider" ? ridersOnly(req.path) : canWrite(actor.role, req.path);
    if (!allowed) return bad("Your role isn't allowed to change this. Ask the owner.", 403);
  }
  if (isLogisticsPath(req.path)) return handleLogistics(req);
  const asked = num(req.query.get("branch"), NaN);
  const scope = db.branches.some((b) => b.id === asked) ? asked : null;
  for (const [m, re, h] of R) {
    if (m !== req.method) continue;
    const match = req.path.match(re);
    if (!match) continue;
    const res = await h({ ...req, db, p: match.slice(1), email: emailFromCustomerToken(req.auth), actor, scope });
    if (req.method !== "GET") saveDB(db);
    return res;
  }
  return null;
}
