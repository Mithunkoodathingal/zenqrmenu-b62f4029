/**
 * OrbitDine logistics & delivery-wallet rules (demo implementation of the
 * planned backend). Pure functions over a state object; all money is integer
 * paise. The real Django service must enforce the same rules server-side.
 */

export type Paise = number;
export const rupees = (r: number): Paise => Math.round(r * 100);
export const toRupees = (p: Paise) => p / 100;
export function inr(p: Paise, opts: { sign?: boolean } = {}) {
  const v = Math.abs(p) / 100;
  const s = v.toLocaleString("en-IN", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  return `${p < 0 ? "−" : opts.sign && p > 0 ? "+" : ""}₹${s}`;
}
const roundRupee = (p: Paise) => Math.round(p / 100) * 100;

// ─── Types ───────────────────────────────────────────────────────────────────
export type FeeMode = "percent" | "fixed" | "hybrid";
export interface PricingRule { mode: FeeMode; percent: number; fixed: Paise; min_fee: Paise; free_delivery_min_food: Paise; promo_label: string }
export interface Pricing {
  global: PricingRule;
  city: Record<string, Partial<PricingRule>>;
  restaurant: Record<string, Partial<PricingRule>>;
  /** Who absorbs a final Porter fare above the quote; the customer never pays more than approved. */
  variance_bearer: "orbitdine" | "restaurant";
  variance_tolerance_pct: number;
}
export interface RateCard { id: number; city: string; vehicle: string; base_fare: Paise; included_km: number; per_km: Paise; slab_from_km: number; slab_per_km: Paise; surcharge_pct: number; active: boolean }
export interface PorterConfig { environment: "sandbox" | "production"; api_key_masked: string; client_id_masked: string; service_areas: string[]; vehicles: string[]; auto_book_on_ready: boolean; booking_timeout_s: number; central_balance: Paise; min_balance: Paise; recharges: { id: number; amount: Paise; reference: string; at: string }[] }
export type WalletStatus = "active" | "suspended";
export interface Wallet { restaurant_id: number; name: string; city: string; branches: string[]; available: Paise; reserved: Paise; outstanding: Paise; credit_limit: Paise; credit_used: Paise; credit_expiry: string | null; credit_status: "none" | "active" | "suspended" | "expired"; status: WalletStatus; low_threshold: Paise }
export type TxType = "recharge" | "reservation" | "reservation_release" | "porter_advance" | "customer_reimbursement" | "credit_utilization" | "credit_repayment" | "cancellation_charge" | "refund_adjustment" | "admin_adjustment";
export interface WalletTx { id: number; restaurant_id: number; type: TxType; amount: Paise; available_after: Paise; reserved_after: Paise; credit_used_after: Paise; order_id?: number; note: string; at: string; key: string }
export interface CreditApp { id: number; restaurant_id: number; amount: Paise; reason: string; status: "pending" | "approved" | "rejected"; approved_limit?: Paise; expiry?: string; decided_note?: string; at: string }
export interface Quote { id: number; restaurant_id: number; city: string; vehicle: string; distance_km: number; porter_fare: Paise; fee: Paise; customer_charge: Paise; promo: boolean; kind: "live" | "estimated"; deliverable: boolean; reason?: string; order_id?: number; at: string }
export type Stage = "quote_obtained" | "order_confirmed" | "preparing" | "ready" | "booking_requested" | "driver_assigned" | "picked_up" | "in_transit" | "delivered"
  | "booking_failed" | "funding_failed" | "payment_failed" | "customer_cancelled" | "porter_cancelled" | "manual_delivery";
export type FinStatus = "payment_captured" | "transfer_pending" | "transfer_created" | "settlement_completed" | "reimbursement_pending" | "reconciled" | "failed" | "refunded" | "disputed" | "not_started";
export interface Booking { id: string; driver: string; phone: string; vehicle: string; plate: string; quoted_fare: Paise; actual_fare: Paise | null; cancel_charge: Paise; status: "requested" | "assigned" | "picked_up" | "in_transit" | "delivered" | "cancelled" | "failed"; eta_min: number; progress: number;
  /** 4-digit code Porter returns with an accepted booking; its driver asks the diner for it at the door. */
  delivery_otp?: string }
export interface Job {
  order_id: number; order_number: string; restaurant_id: number; customer_name: string; city: string; quote_id: number; quote_kind: "live" | "estimated";
  food_total: Paise; porter_quote: Paise; fee: Paise; customer_charge: Paise; payment_method: "online" | "cash";
  stage: Stage; history: { stage: Stage; at: string; note?: string }[]; failure?: string;
  reservation: { wallet: Paise; credit: Paise } | null; advance: Paise; booking: Booking | null; manual: boolean;
  fin: { payment: FinStatus; transfer: FinStatus; reimbursement: FinStatus; reimbursed: Paise; variance: Paise; revenue: Paise | null; refunded: Paise };
  cod?: { collected_by: string; expected: Paise; collected: Paise; due_to_orbitdine: Paise; settled: Paise; status: FinStatus };
  at: string;
}
export type ScenarioKey = "insufficient_balance" | "credit_exceeded" | "porter_unavailable" | "quote_unavailable" | "booking_rejected" | "booking_timeout" | "fare_differs" | "payment_failure" | "settlement_failure" | "cod_partial";
export interface Audit { id: number; at: string; actor: string; action: string; detail: string; restaurant_id?: number; order_id?: number; amount?: Paise }
export interface LState {
  version: number; seq: number;
  pricing: Pricing; rate_cards: RateCard[]; porter: PorterConfig;
  wallets: Wallet[]; tx: WalletTx[]; credit_apps: CreditApp[]; quotes: Quote[]; jobs: Job[]; audit: Audit[];
  scenarios: Record<ScenarioKey, boolean>; failed_tx: { id: number; at: string; kind: string; detail: string; amount: Paise }[];
}

export class LogisticsError extends Error { constructor(public code: string, message: string, public status = 409) { super(message); } }

// ─── Helpers ─────────────────────────────────────────────────────────────────
const now = () => new Date().toISOString();
const nid = (s: LState) => ++s.seq;
export const wallet = (s: LState, rid: number) => {
  const w = s.wallets.find((x) => x.restaurant_id === rid);
  if (!w) throw new LogisticsError("no_wallet", "This restaurant has no OrbitDine Delivery Wallet.", 404);
  return w;
};
export const job = (s: LState, orderId: number) => {
  const j = s.jobs.find((x) => x.order_id === orderId);
  if (!j) throw new LogisticsError("no_job", "No OrbitDine delivery exists for this order.", 404);
  return j;
};
export const creditRemaining = (w: Wallet) => (w.credit_status === "active" && (!w.credit_expiry || Date.parse(w.credit_expiry) > Date.now()) ? Math.max(0, w.credit_limit - w.credit_used) : 0);
const audit = (s: LState, actor: string, action: string, detail: string, extra: Partial<Audit> = {}) => { s.audit.unshift({ id: nid(s), at: now(), actor, action, detail, ...extra }); };
function addTx(s: LState, w: Wallet, type: TxType, amount: Paise, note: string, key: string, order_id?: number) {
  if (s.tx.some((t) => t.key === key)) return false; // idempotent: never record the same event twice
  s.tx.unshift({ id: nid(s), restaurant_id: w.restaurant_id, type, amount, available_after: w.available, reserved_after: w.reserved, credit_used_after: w.credit_used, note, at: now(), key, ...(order_id ? { order_id } : {}) });
  return true;
}
const push = (j: Job, stage: Stage, note?: string) => { j.stage = stage; j.history.push({ stage, at: now(), ...(note ? { note } : {}) }); };

// ─── Pricing ─────────────────────────────────────────────────────────────────
export function resolveRule(p: Pricing, city: string, rid: number): PricingRule {
  return { ...p.global, ...(p.city[city] ?? {}), ...(p.restaurant[String(rid)] ?? {}) };
}
export function serviceFee(rule: PricingRule, fare: Paise): Paise {
  const pct = Math.round((fare * rule.percent) / 100);
  const raw = rule.mode === "percent" ? pct : rule.mode === "fixed" ? rule.fixed : rule.fixed + pct;
  return roundRupee(Math.max(rule.min_fee, raw));
}
export function estimateFare(card: RateCard, km: number): Paise {
  const d = Math.max(0, km);
  const normal = Math.max(0, Math.min(d, card.slab_from_km) - card.included_km);
  const slab = Math.max(0, d - Math.max(card.slab_from_km, card.included_km));
  const base = card.base_fare + Math.round(normal * card.per_km) + Math.round(slab * card.slab_per_km);
  return roundRupee(base + Math.round((base * card.surcharge_pct) / 100));
}
/** Demo stand-in for Porter's live quote: a few percent under the rate-card estimate. */
export const liveFare = (card: RateCard, km: number) => roundRupee(estimateFare(card, km) * 0.95);

export function priceDelivery(s: LState, input: { restaurant_id: number; city: string; distance_km: number; food_total: Paise; vehicle?: string; live: boolean }) {
  const card = s.rate_cards.find((c) => c.active && c.city === input.city && (!input.vehicle || c.vehicle === input.vehicle)) ?? s.rate_cards.find((c) => c.active);
  if (!card) throw new LogisticsError("no_rate_card", "No rate card is configured for this city.");
  const porter_fare = input.live ? liveFare(card, input.distance_km) : estimateFare(card, input.distance_km);
  const rule = resolveRule(s.pricing, input.city, input.restaurant_id);
  const fee = serviceFee(rule, porter_fare);
  const promo = rule.free_delivery_min_food > 0 && input.food_total >= rule.free_delivery_min_food;
  return { card, porter_fare, fee, promo, customer_charge: promo ? 0 : porter_fare + fee };
}

// ─── Funding checks ──────────────────────────────────────────────────────────
export function fundingFor(s: LState, w: Wallet, amount: Paise): { ok: true; wallet: Paise; credit: Paise } | { ok: false; code: string; reason: string } {
  if (w.status !== "active") return { ok: false, code: "wallet_suspended", reason: "The restaurant's delivery wallet is suspended." };
  if (s.scenarios.insufficient_balance) return { ok: false, code: "insufficient_balance", reason: "Restaurant wallet balance is too low for this booking (demo scenario)." };
  const fromWallet = Math.min(w.available, amount);
  const short = amount - fromWallet;
  if (short > 0) {
    if (s.scenarios.credit_exceeded || short > creditRemaining(w))
      return { ok: false, code: w.credit_limit > 0 ? "credit_exceeded" : "insufficient_balance", reason: w.credit_limit > 0 ? `Needs ${inr(short)} of credit; only ${inr(s.scenarios.credit_exceeded ? 0 : creditRemaining(w))} is left.` : `Wallet has ${inr(w.available)}; booking needs ${inr(amount)}.` };
  }
  if (s.porter.central_balance < amount) return { ok: false, code: "central_low", reason: "OrbitDine's central Porter balance is too low." };
  return { ok: true, wallet: fromWallet, credit: short };
}

// ─── Quote (checkout) ────────────────────────────────────────────────────────
export function createQuote(s: LState, input: { restaurant_id: number; distance_km: number; food_total: Paise }): Quote {
  const w = wallet(s, input.restaurant_id);
  if (s.scenarios.porter_unavailable || !s.porter.service_areas.includes(w.city))
    throw new LogisticsError("unserviceable", "OrbitDine delivery is unavailable for this address right now. Choose pickup or try later.", 422);
  const live = !s.scenarios.quote_unavailable;
  const p = priceDelivery(s, { restaurant_id: w.restaurant_id, city: w.city, distance_km: input.distance_km, food_total: input.food_total, live });
  const f = fundingFor(s, w, p.porter_fare);
  const q: Quote = { id: nid(s), restaurant_id: w.restaurant_id, city: w.city, vehicle: p.card.vehicle, distance_km: Math.round(input.distance_km * 10) / 10, porter_fare: p.porter_fare, fee: p.fee, customer_charge: p.customer_charge, promo: p.promo, kind: live ? "live" : "estimated", deliverable: f.ok, ...(f.ok ? {} : { reason: "Delivery is unavailable from this restaurant right now. Choose pickup instead." }), at: now() };
  s.quotes.unshift(q);
  return q;
}

// ─── Order lifecycle ─────────────────────────────────────────────────────────
export function attachOrder(s: LState, input: { quote_id: number; order_id: number; order_number: string; customer_name: string; payment_method: "online" | "cash"; food_total: Paise }): Job {
  const existing = s.jobs.find((j) => j.order_id === input.order_id);
  if (existing) return existing;
  const q = s.quotes.find((x) => x.id === input.quote_id);
  if (!q) throw new LogisticsError("quote_missing", "The delivery quote has expired. Refresh the quote and try again.", 400);
  if (q.order_id && q.order_id !== input.order_id) throw new LogisticsError("quote_used", "This delivery quote was already used.", 409);
  if (!q.deliverable) throw new LogisticsError("not_deliverable", q.reason ?? "Delivery is unavailable.", 409);
  q.order_id = input.order_id;
  const failedPayment = input.payment_method === "online" && s.scenarios.payment_failure;
  const j: Job = {
    order_id: input.order_id, order_number: input.order_number, restaurant_id: q.restaurant_id, customer_name: input.customer_name, city: q.city, quote_id: q.id, quote_kind: q.kind,
    food_total: input.food_total, porter_quote: q.porter_fare, fee: q.fee, customer_charge: q.customer_charge, payment_method: input.payment_method,
    stage: "quote_obtained", history: [{ stage: "quote_obtained", at: q.at, note: q.kind === "live" ? "Live Porter quote (demo)" : "Estimated from rate card" }],
    reservation: null, advance: 0, booking: null, manual: false,
    fin: { payment: input.payment_method === "online" ? (failedPayment ? "failed" : "payment_captured") : "not_started", transfer: "not_started", reimbursement: "not_started", reimbursed: 0, variance: 0, revenue: null, refunded: 0 },
    at: now(),
  };
  if (failedPayment) { push(j, "payment_failed", "Customer payment failed — nothing booked"); s.failed_tx.unshift({ id: nid(s), at: now(), kind: "payment", detail: `Payment failed for ${input.order_number}`, amount: input.food_total + q.customer_charge }); }
  else push(j, "order_confirmed");
  s.jobs.unshift(j);
  audit(s, "system", "order_attached", `${input.order_number} · delivery ${inr(q.customer_charge)} (${q.kind})`, { restaurant_id: q.restaurant_id, order_id: input.order_id });
  return j;
}

export function markPreparing(s: LState, orderId: number) { const j = job(s, orderId); if (j.stage === "order_confirmed") push(j, "preparing"); return j; }

function releaseReservation(s: LState, j: Job, why: string) {
  if (!j.reservation) return;
  const w = wallet(s, j.restaurant_id);
  const r = j.reservation; j.reservation = null;
  w.reserved -= r.wallet + r.credit; w.available += r.wallet; w.credit_used -= r.credit;
  addTx(s, w, "reservation_release", r.wallet + r.credit, why, `release:${j.order_id}:${j.history.length}`, j.order_id);
}

/** Restaurant marks the order READY: reserve → check → re-quote → book Porter. Idempotent. */
export function markReady(s: LState, orderId: number, actor = "restaurant"): Job {
  const j = job(s, orderId);
  if (j.booking && !["failed", "cancelled"].includes(j.booking.status)) return j; // never double-book
  if (["delivered", "customer_cancelled", "manual_delivery", "payment_failed"].includes(j.stage)) return j;
  if (!["ready", "booking_failed", "funding_failed", "porter_cancelled"].includes(j.stage)) push(j, "ready");
  const w = wallet(s, j.restaurant_id);
  const amount = j.porter_quote;
  if (!j.reservation) {
    const f = fundingFor(s, w, amount);
    if (f.ok === false) { push(j, "funding_failed", f.reason); j.failure = f.reason; audit(s, actor, "booking_blocked", `${j.order_number}: ${f.reason}`, { restaurant_id: w.restaurant_id, order_id: j.order_id }); return j; }
    w.available -= f.wallet; w.reserved += f.wallet + f.credit; w.credit_used += f.credit;
    j.reservation = { wallet: f.wallet, credit: f.credit };
    addTx(s, w, "reservation", -(f.wallet + f.credit), `Reserved for ${j.order_number}`, `reserve:${j.order_id}:${j.history.length}`, j.order_id);
    if (f.credit) addTx(s, w, "credit_utilization", f.credit, `Credit used for ${j.order_number}`, `credit:${j.order_id}:${j.history.length}`, j.order_id);
  }
  push(j, "booking_requested");
  if (s.scenarios.booking_rejected || s.scenarios.booking_timeout) {
    const why = s.scenarios.booking_timeout ? "Porter did not respond in time (demo scenario)" : "Porter rejected the booking (demo scenario)";
    releaseReservation(s, j, `Released: ${why}`);
    push(j, "booking_failed", why); j.failure = why;
    s.failed_tx.unshift({ id: nid(s), at: now(), kind: "booking", detail: `${j.order_number}: ${why}`, amount });
    audit(s, "porter", "booking_failed", `${j.order_number}: ${why}`, { restaurant_id: w.restaurant_id, order_id: j.order_id });
    return j;
  }
  // Booking accepted: the reservation becomes a Porter advance paid from the central account.
  const r = j.reservation!;
  w.reserved -= r.wallet + r.credit; w.outstanding += amount; j.advance = amount; j.reservation = null;
  addTx(s, w, "porter_advance", -amount, `Porter advance for ${j.order_number} (reserved → outstanding)`, `advance:${j.order_id}`, j.order_id);
  s.porter.central_balance -= amount;
  const n = j.order_id % DRIVERS.length;
  j.booking = { id: `CRN${String(j.order_id).slice(-6)}${j.history.length}`, driver: DRIVERS[n]![0], phone: DRIVERS[n]![1], vehicle: "2 Wheeler", plate: DRIVERS[n]![2], quoted_fare: amount, actual_fare: null, cancel_charge: 0, status: "assigned", eta_min: 6 + (n % 5), progress: 0, delivery_otp: porterOtp(j.order_id, j.history.length) };
  j.failure = undefined;
  push(j, "driver_assigned", `${j.booking.driver} · ${j.booking.plate}`);
  audit(s, "porter", "booking_confirmed", `${j.order_number} → ${j.booking.id} (${inr(amount)})`, { restaurant_id: w.restaurant_id, order_id: j.order_id, amount });
  return j;
}
const DRIVERS: [string, string, string][] = [["Anil Kumar", "+91 90000 11021", "KL 11 AB 2041"], ["Faisal M.", "+91 90000 11022", "KL 11 BC 7733"], ["Sreejith P.", "+91 90000 11023", "KL 11 CF 1180"], ["Ramesh V.", "+91 90000 11024", "KL 11 DK 4420"]];

/** Simulates Porter's next tracking update. */
export function advanceDelivery(s: LState, orderId: number): Job {
  const j = job(s, orderId);
  const b = j.booking;
  if (!b || ["delivered", "cancelled", "failed"].includes(b.status)) return j;
  if (b.status === "assigned") { b.status = "picked_up"; b.progress = 15; push(j, "picked_up"); return j; }
  if (b.status === "picked_up") { b.status = "in_transit"; b.progress = 55; push(j, "in_transit"); return j; }
  if (b.status === "in_transit" && b.progress < 85) { b.progress = 85; return j; }
  completeDelivery(s, j);
  return j;
}

function completeDelivery(s: LState, j: Job) {
  const b = j.booking!;
  const w = wallet(s, j.restaurant_id);
  const actual = s.scenarios.fare_differs ? roundRupee(b.quoted_fare * 1.18) : b.quoted_fare;
  b.actual_fare = actual; b.status = "delivered"; b.progress = 100;
  const variance = actual - b.quoted_fare;
  j.fin.variance = variance;
  if (variance) {
    s.porter.central_balance -= variance;
    if (s.pricing.variance_bearer === "restaurant") {
      // Restaurant absorbs the difference; the customer is never charged more than approved.
      w.available -= variance;
      addTx(s, w, "porter_advance", -variance, `Fare difference on ${j.order_number} (quote ${inr(b.quoted_fare)}, final ${inr(actual)})`, `variance:${j.order_id}`, j.order_id);
    }
    audit(s, "porter", "fare_variance", `${j.order_number}: final ${inr(actual)} vs quote ${inr(b.quoted_fare)} — borne by ${s.pricing.variance_bearer}`, { restaurant_id: w.restaurant_id, order_id: j.order_id, amount: variance });
  }
  push(j, "delivered", variance ? `Final fare ${inr(actual)} (quote ${inr(b.quoted_fare)})` : undefined);
  j.fin.revenue = j.customer_charge - b.quoted_fare - (s.pricing.variance_bearer === "orbitdine" ? variance : 0);
  j.fin.reimbursement = "reimbursement_pending";
  if (j.payment_method === "online") j.fin.transfer = "transfer_pending";
  else {
    const expected = j.food_total + j.customer_charge;
    const collected = s.scenarios.cod_partial ? roundRupee(expected * 0.8) : expected;
    j.cod = { collected_by: b.driver, expected, collected, due_to_orbitdine: j.customer_charge, settled: 0, status: collected < expected ? "disputed" : "reimbursement_pending" };
    j.fin.payment = "payment_captured";
  }
}

/** Reimburses the restaurant's advance; credit is repaid first. Only after the delivery money is accounted for. */
function reimburse(s: LState, j: Job) {
  if (j.fin.reimbursement === "reconciled") return;
  const w = wallet(s, j.restaurant_id);
  const amount = j.advance;
  w.outstanding -= amount;
  const repay = Math.min(w.credit_used, amount);
  if (repay) { w.credit_used -= repay; addTx(s, w, "credit_repayment", repay, `Credit repaid from ${j.order_number} collection`, `repay:${j.order_id}`, j.order_id); }
  w.available += amount - repay;
  addTx(s, w, "customer_reimbursement", amount, `Customer delivery collection for ${j.order_number}`, `reimb:${j.order_id}`, j.order_id);
  j.fin.reimbursed = amount; j.fin.reimbursement = "reconciled";
}

export function createTransfer(s: LState, orderId: number, actor = "admin") {
  const j = job(s, orderId);
  if (j.fin.transfer !== "transfer_pending" && j.fin.transfer !== "failed") throw new LogisticsError("bad_state", "Only pending or failed transfers can be created.");
  j.fin.transfer = "transfer_created";
  audit(s, actor, "transfer_created", `${j.order_number}: split transfer created (not yet settled)`, { order_id: orderId, restaurant_id: j.restaurant_id });
  return j;
}
export function settleTransfer(s: LState, orderId: number, actor = "admin") {
  const j = job(s, orderId);
  if (j.fin.transfer !== "transfer_created") throw new LogisticsError("bad_state", "Create the transfer before marking it settled.");
  if (s.scenarios.settlement_failure) {
    j.fin.transfer = "failed";
    s.failed_tx.unshift({ id: nid(s), at: now(), kind: "settlement", detail: `Settlement failed for ${j.order_number}`, amount: j.customer_charge });
    audit(s, "gateway", "settlement_failed", `${j.order_number}: settlement failed (demo scenario)`, { order_id: orderId, restaurant_id: j.restaurant_id });
    return j;
  }
  j.fin.transfer = "settlement_completed";
  reimburse(s, j);
  audit(s, actor, "settlement_completed", `${j.order_number}: settled, advance ${inr(j.advance)} reimbursed`, { order_id: orderId, restaurant_id: j.restaurant_id, amount: j.advance });
  return j;
}
export function recordCodSettlement(s: LState, orderId: number, amount: Paise, actor = "admin") {
  const j = job(s, orderId);
  if (!j.cod) throw new LogisticsError("bad_state", "This order has no cash collection.");
  if (amount <= 0) throw new LogisticsError("bad_amount", "Enter an amount above zero.", 400);
  const left = j.cod.due_to_orbitdine - j.cod.settled;
  if (amount > left) throw new LogisticsError("bad_amount", `Only ${inr(left)} is still due.`, 400);
  j.cod.settled += amount;
  audit(s, actor, "cod_settlement", `${j.order_number}: ${inr(amount)} cash delivery amount settled`, { order_id: orderId, restaurant_id: j.restaurant_id, amount });
  if (j.cod.settled >= j.cod.due_to_orbitdine) { j.cod.status = "settlement_completed"; reimburse(s, j); }
  return j;
}

export function cancelDelivery(s: LState, orderId: number, by: "customer" | "porter", actor: string = by): Job {
  const j = job(s, orderId);
  if (["delivered", "customer_cancelled", "manual_delivery"].includes(j.stage)) throw new LogisticsError("bad_state", "This delivery can no longer be cancelled.");
  const w = wallet(s, j.restaurant_id);
  releaseReservation(s, j, `Released: cancelled by ${by}`);
  const b = j.booking;
  if (b && !["cancelled", "failed", "delivered"].includes(b.status)) {
    const charge = by === "customer" && b.status !== "assigned" ? Math.min(rupees(50), roundRupee(b.quoted_fare * 0.3)) : 0;
    b.status = "cancelled"; b.cancel_charge = charge; b.actual_fare = charge;
    // Return the advance; a Porter cancellation charge (if any) stays with the restaurant.
    s.porter.central_balance += b.quoted_fare - charge;
    w.outstanding -= j.advance;
    const repay = Math.min(w.credit_used, j.advance);
    w.credit_used -= repay; w.available += j.advance - repay;
    addTx(s, w, "refund_adjustment", j.advance, `Advance returned: ${j.order_number} cancelled${repay ? ` (${inr(repay)} repaid credit)` : ""}`, `cancel-return:${j.order_id}:${j.history.length}`, j.order_id);
    if (charge) { w.available -= charge; addTx(s, w, "cancellation_charge", -charge, `Porter cancellation charge on ${j.order_number}`, `cancel-charge:${j.order_id}`, j.order_id); }
    j.advance = 0;
  }
  if (by === "customer") {
    push(j, "customer_cancelled");
    if (j.fin.payment === "payment_captured" && j.payment_method === "online") { j.fin.payment = "refunded"; j.fin.refunded = j.food_total + j.customer_charge; }
    j.fin.reimbursement = "not_started"; j.fin.transfer = "not_started"; j.fin.revenue = 0;
  } else push(j, "porter_cancelled", "Porter cancelled — rebook or use your own rider");
  audit(s, actor, "delivery_cancelled", `${j.order_number} cancelled by ${by}`, { order_id: orderId, restaurant_id: j.restaurant_id });
  return j;
}

/** Fallback: the restaurant delivers itself. No Porter cost; the customer's delivery charge goes to the restaurant. */
export function switchToManual(s: LState, orderId: number, actor = "restaurant"): Job {
  const j = job(s, orderId);
  if (j.stage === "delivered" || j.stage === "customer_cancelled") throw new LogisticsError("bad_state", "This delivery is already finished.");
  if (j.booking && ["assigned", "picked_up", "in_transit"].includes(j.booking.status)) throw new LogisticsError("bad_state", "A Porter driver is on this order. Cancel the booking first.");
  releaseReservation(s, j, "Released: switched to own rider");
  j.manual = true; j.fin.revenue = 0; j.fin.reimbursement = "not_started";
  push(j, "manual_delivery", "Delivered by the restaurant's own rider");
  audit(s, actor, "manual_fallback", `${j.order_number} switched to restaurant delivery`, { order_id: orderId, restaurant_id: j.restaurant_id });
  return j;
}

// ─── Wallet & credit ─────────────────────────────────────────────────────────
export function recharge(s: LState, rid: number, amount: Paise, key: string, actor = "restaurant") {
  const w = wallet(s, rid);
  if (!Number.isInteger(amount) || amount < rupees(100)) throw new LogisticsError("bad_amount", "Recharge at least ₹100.", 400);
  if (amount > rupees(200000)) throw new LogisticsError("bad_amount", "Recharge at most ₹2,00,000 at a time.", 400);
  if (s.tx.some((t) => t.key === `recharge:${key}`)) return w; // retry of the same payment
  if (s.scenarios.payment_failure) {
    s.failed_tx.unshift({ id: nid(s), at: now(), kind: "recharge", detail: `Wallet recharge failed for ${w.name}`, amount });
    throw new LogisticsError("payment_failed", "The recharge payment failed (demo scenario). No money was added.", 402);
  }
  const repay = Math.min(w.credit_used, amount);
  if (repay) { w.credit_used -= repay; addTx(s, w, "credit_repayment", repay, "Credit repaid from recharge", `recharge-repay:${key}`); }
  w.available += amount - repay;
  addTx(s, w, "recharge", amount, "Wallet recharge (demo payment)", `recharge:${key}`);
  audit(s, actor, "wallet_recharge", `${w.name}: ${inr(amount)}`, { restaurant_id: rid, amount });
  return w;
}
export function adjustWallet(s: LState, rid: number, amount: Paise, reason: string, actor = "admin") {
  const w = wallet(s, rid);
  if (!reason.trim()) throw new LogisticsError("reason_required", "Give a reason for the adjustment.", 400);
  if (!amount) throw new LogisticsError("bad_amount", "Enter a non-zero amount.", 400);
  if (w.available + amount < 0) throw new LogisticsError("bad_amount", "The adjustment would make the available balance negative.", 400);
  w.available += amount;
  addTx(s, w, "admin_adjustment", amount, reason.trim(), `adj:${nid(s)}`);
  audit(s, actor, "wallet_adjustment", `${w.name}: ${inr(amount, { sign: true })} — ${reason.trim()}`, { restaurant_id: rid, amount });
  return w;
}
export function setWalletStatus(s: LState, rid: number, status: WalletStatus, reason: string, actor = "admin") {
  const w = wallet(s, rid);
  if (!reason.trim()) throw new LogisticsError("reason_required", "Give a reason.", 400);
  w.status = status;
  audit(s, actor, status === "suspended" ? "wallet_suspended" : "wallet_reactivated", `${w.name} — ${reason.trim()}`, { restaurant_id: rid });
  return w;
}
export function applyForCredit(s: LState, rid: number, amount: Paise, reason: string) {
  const w = wallet(s, rid);
  if (amount < rupees(500)) throw new LogisticsError("bad_amount", "Request at least ₹500 of credit.", 400);
  if (s.credit_apps.some((a) => a.restaurant_id === rid && a.status === "pending")) throw new LogisticsError("pending", "You already have a credit application under review.");
  const a: CreditApp = { id: nid(s), restaurant_id: rid, amount, reason: reason.trim(), status: "pending", at: now() };
  s.credit_apps.unshift(a);
  audit(s, w.name, "credit_applied", `${w.name} requested ${inr(amount)} credit`, { restaurant_id: rid, amount });
  return a;
}
export function decideCredit(s: LState, appId: number, decision: "approved" | "rejected", opts: { limit?: Paise; expiry?: string; note?: string }, actor = "admin") {
  const a = s.credit_apps.find((x) => x.id === appId);
  if (!a) throw new LogisticsError("not_found", "Application not found.", 404);
  if (a.status !== "pending") throw new LogisticsError("bad_state", "This application was already decided.");
  const w = wallet(s, a.restaurant_id);
  a.status = decision; a.decided_note = opts.note ?? "";
  if (decision === "approved") {
    const limit = opts.limit ?? a.amount;
    if (limit < w.credit_used) throw new LogisticsError("bad_amount", "The limit cannot be below credit already used.", 400);
    a.approved_limit = limit; a.expiry = opts.expiry ?? undefined;
    w.credit_limit = limit; w.credit_expiry = opts.expiry ?? null; w.credit_status = "active";
  }
  audit(s, actor, `credit_${decision}`, `${w.name}: ${decision === "approved" ? `limit ${inr(a.approved_limit!)}` : "rejected"}`, { restaurant_id: w.restaurant_id });
  return a;
}
export function setCreditLimit(s: LState, rid: number, limit: Paise, expiry: string | null, status: Wallet["credit_status"], actor = "admin") {
  const w = wallet(s, rid);
  if (limit < w.credit_used) throw new LogisticsError("bad_amount", `The limit cannot be below credit already used (${inr(w.credit_used)}).`, 400);
  w.credit_limit = limit; w.credit_expiry = expiry; w.credit_status = limit > 0 ? status : "none";
  audit(s, actor, "credit_limit_set", `${w.name}: ${inr(limit)}, ${w.credit_status}${expiry ? ` until ${expiry.slice(0, 10)}` : ""}`, { restaurant_id: rid });
  return w;
}
export function rechargeCentral(s: LState, amount: Paise, reference: string, actor = "admin") {
  if (amount <= 0) throw new LogisticsError("bad_amount", "Enter an amount above zero.", 400);
  s.porter.central_balance += amount;
  s.porter.recharges.unshift({ id: nid(s), amount, reference: reference || `PORTER-TOPUP-${s.seq}`, at: now() });
  audit(s, actor, "central_recharge", `Central Porter wallet +${inr(amount)}`, { amount });
}

// ─── Summaries ───────────────────────────────────────────────────────────────
export function overview(s: LState) {
  const sum = (f: (w: Wallet) => number) => s.wallets.reduce((t, w) => t + f(w), 0);
  const delivered = s.jobs.filter((j) => j.stage === "delivered");
  return {
    central_balance: s.porter.central_balance, central_low: s.porter.central_balance < s.porter.min_balance,
    wallet_liabilities: sum((w) => w.available), reserved: sum((w) => w.reserved), outstanding: sum((w) => w.outstanding),
    credit_limit: sum((w) => w.credit_limit), credit_used: sum((w) => w.credit_used),
    delivery_revenue: s.jobs.reduce((t, j) => t + (j.fin.revenue ?? 0), 0),
    customer_collections: delivered.reduce((t, j) => t + j.customer_charge, 0),
    porter_expense: s.jobs.reduce((t, j) => t + (j.booking?.actual_fare ?? 0), 0),
    active_bookings: s.jobs.filter((j) => ["booking_requested", "driver_assigned", "picked_up", "in_transit"].includes(j.stage)).length,
    alerts: [
      ...(s.porter.central_balance < s.porter.min_balance ? [`Central Porter balance ${inr(s.porter.central_balance)} is below the ${inr(s.porter.min_balance)} minimum.`] : []),
      ...s.wallets.filter((w) => w.status === "active" && w.available < w.low_threshold).map((w) => `${w.name} wallet is low (${inr(w.available)}).`),
      ...s.wallets.filter((w) => w.status === "suspended").map((w) => `${w.name} wallet is suspended.`),
      ...s.jobs.filter((j) => ["booking_failed", "funding_failed"].includes(j.stage)).map((j) => `${j.order_number}: ${j.failure ?? "booking failed"}`),
      ...s.jobs.filter((j) => j.cod?.status === "disputed").map((j) => `${j.order_number}: cash collected short by ${inr(j.cod!.expected - j.cod!.collected)}.`),
      ...(s.credit_apps.some((a) => a.status === "pending") ? [`${s.credit_apps.filter((a) => a.status === "pending").length} credit application(s) waiting for review.`] : []),
    ],
  };
}
/** Restaurant-scoped view: never includes other restaurants' data. */
export function restaurantView(s: LState, rid: number) {
  const w = wallet(s, rid);
  return { wallet: { ...w, credit_remaining: creditRemaining(w) }, tx: s.tx.filter((t) => t.restaurant_id === rid), jobs: s.jobs.filter((j) => j.restaurant_id === rid), credit_apps: s.credit_apps.filter((a) => a.restaurant_id === rid) };
}
/** Stand-in for the OTP in Porter's booking response: stable per booking attempt, always four digits. */
export const porterOtp = (orderId: number, attempt: number) => String(1000 + ((orderId * 7919 + attempt * 104729) % 9000));
/** The Porter OTP for an order while its booking is live, else null. */
export function porterHandoverCode(s: LState, orderId: number): string | null {
  const b = s.jobs.find((x) => x.order_id === orderId)?.booking;
  return b && !["failed", "cancelled"].includes(b.status) ? (b.delivery_otp ?? null) : null;
}
/** What a diner may see: progress and driver only, no money internals. */
export function publicTracking(s: LState, orderId: number) {
  const j = s.jobs.find((x) => x.order_id === orderId);
  if (!j) return null;
  return { order_id: j.order_id, stage: j.stage, history: j.history.map((h) => ({ stage: h.stage, at: h.at })), manual: j.manual, quote_kind: j.quote_kind, delivery_charge: j.customer_charge,
    driver: j.booking && !["failed", "cancelled"].includes(j.booking.status) ? { name: j.booking.driver, phone: j.booking.phone, vehicle: j.booking.vehicle, plate: j.booking.plate, eta_min: j.booking.eta_min, progress: j.booking.progress } : null };
}
