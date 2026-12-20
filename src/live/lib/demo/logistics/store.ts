/** Demo persistence for the logistics engine (browser storage). Replaced by the Django service at go-live. */
import { attachOrder, advanceDelivery, applyForCredit, cancelDelivery, createQuote, createTransfer, markReady, recordCodSettlement, rupees, settleTransfer, switchToManual, type LState, type ScenarioKey } from "./engine";

const KEY = "orbitdine_logistics_demo_v1";
export const OWNER_RID = 99100;
const SCENARIOS: Record<ScenarioKey, boolean> = { insufficient_balance: false, credit_exceeded: false, porter_unavailable: false, quote_unavailable: false, booking_rejected: false, booking_timeout: false, fare_differs: false, payment_failure: false, settlement_failure: false, cod_partial: false };

export function seedState(ownerName = "Orbit Demo Kitchen"): LState {
  const s: LState = {
    version: 1, seq: 100,
    pricing: {
      global: { mode: "percent", percent: 15, fixed: rupees(10), min_fee: rupees(10), free_delivery_min_food: 0, promo_label: "" },
      city: { Kochi: { mode: "hybrid", percent: 10, fixed: rupees(5) } },
      restaurant: { "99050": { min_fee: rupees(12) } },
      variance_bearer: "orbitdine", variance_tolerance_pct: 10,
    },
    rate_cards: [
      { id: 1, city: "Kozhikode", vehicle: "2 Wheeler", base_fare: rupees(40), included_km: 2, per_km: rupees(10), slab_from_km: 8, slab_per_km: rupees(14), surcharge_pct: 0, active: true },
      { id: 2, city: "Kozhikode", vehicle: "3 Wheeler", base_fare: rupees(90), included_km: 2, per_km: rupees(18), slab_from_km: 8, slab_per_km: rupees(22), surcharge_pct: 0, active: true },
      { id: 3, city: "Kochi", vehicle: "2 Wheeler", base_fare: rupees(45), included_km: 2, per_km: rupees(11), slab_from_km: 8, slab_per_km: rupees(15), surcharge_pct: 5, active: true },
    ],
    porter: { environment: "sandbox", api_key_masked: "pk_demo_••••••••3f9a", client_id_masked: "orbitdine-ent-••••21", service_areas: ["Kozhikode", "Kochi"], vehicles: ["2 Wheeler", "3 Wheeler"], auto_book_on_ready: true, booking_timeout_s: 90, central_balance: rupees(25000), min_balance: rupees(5000), recharges: [{ id: 1, amount: rupees(25000), reference: "PORTER-TOPUP-0001 (demo)", at: new Date(Date.now() - 6 * 864e5).toISOString() }] },
    wallets: [
      { restaurant_id: OWNER_RID, name: ownerName, city: "Kozhikode", branches: ["Main branch", "Beach Road"], available: rupees(4200), reserved: 0, outstanding: 0, credit_limit: rupees(1500), credit_used: 0, credit_expiry: new Date(Date.now() + 90 * 864e5).toISOString(), credit_status: "active", status: "active", low_threshold: rupees(500) },
      { restaurant_id: 99001, name: "Paragon Kozhikode (Demo)", city: "Kozhikode", branches: ["Nadakkavu", "Mavoor Road"], available: rupees(120), reserved: 0, outstanding: 0, credit_limit: rupees(2000), credit_used: 0, credit_expiry: new Date(Date.now() + 60 * 864e5).toISOString(), credit_status: "active", status: "active", low_threshold: rupees(500) },
      { restaurant_id: 99002, name: "Rahmath Hotel (Demo)", city: "Kozhikode", branches: ["Kuttichira"], available: rupees(100), reserved: 0, outstanding: 0, credit_limit: 0, credit_used: 0, credit_expiry: null, credit_status: "none", status: "active", low_threshold: rupees(400) },
      { restaurant_id: 99050, name: "Kochi Kitchen Co. (Demo)", city: "Kochi", branches: ["Panampilly Nagar", "Kakkanad"], available: rupees(1800), reserved: 0, outstanding: 0, credit_limit: 0, credit_used: 0, credit_expiry: null, credit_status: "none", status: "active", low_threshold: rupees(500) },
    ],
    tx: [], credit_apps: [], quotes: [], jobs: [], audit: [], scenarios: { ...SCENARIOS }, failed_tx: [],
  };
  s.wallets.forEach((w) => { s.tx.push({ id: ++s.seq, restaurant_id: w.restaurant_id, type: "recharge", amount: w.available, available_after: w.available, reserved_after: 0, credit_used_after: 0, note: "Opening balance (demo)", at: new Date(Date.now() - 5 * 864e5).toISOString(), key: `open:${w.restaurant_id}` }); });
  // Replay real operations so every seeded figure follows the same rules as live actions.
  let n = 0;
  const order = (rid: number, km: number, food: number, pay: "online" | "cash", who: string) => {
    n += 1; const q = createQuote(s, { restaurant_id: rid, distance_km: km, food_total: rupees(food) });
    return attachOrder(s, { quote_id: q.id, order_id: 9800000 + n, order_number: `OD-${2400 + n}`, customer_name: who, payment_method: pay, food_total: rupees(food) }).order_id;
  };
  const deliver = (id: number) => { markReady(s, id); for (let i = 0; i < 4; i++) advanceDelivery(s, id); };
  // 1. Paid online, delivered and fully reconciled.
  for (const [rid, km, food, who] of [[OWNER_RID, 4.2, 540, "Arjun N."], [OWNER_RID, 6.8, 820, "Meera K."], [99001, 3.1, 460, "Nikhil R."], [99050, 5.0, 690, "Ann Mary"]] as const) { const id = order(rid, km, food, "online", who); deliver(id); createTransfer(s, id, "system"); settleTransfer(s, id, "system"); }
  // 2. Delivered, transfer pending / created (not yet settled).
  { const id = order(OWNER_RID, 3.4, 380, "online", "Rahul P."); deliver(id); }
  { const id = order(99050, 7.5, 910, "online", "Divya S."); deliver(id); createTransfer(s, id, "system"); }
  // 3. COD delivered: one settled, one awaiting settlement, one short.
  { const id = order(OWNER_RID, 2.6, 300, "cash", "Fathima Z."); deliver(id); recordCodSettlement(s, id, job(id).customer_charge, "system"); }
  { const id = order(99001, 4.8, 520, "cash", "Shibin T."); deliver(id); }
  s.scenarios.cod_partial = true; { const id = order(OWNER_RID, 5.5, 650, "cash", "Vishnu M."); deliver(id); } s.scenarios.cod_partial = false;
  // 4. Fare discrepancy.
  s.scenarios.fare_differs = true; { const id = order(99050, 9.2, 1100, "online", "Joel A."); deliver(id); } s.scenarios.fare_differs = false;
  // 5. In progress.
  { const id = order(OWNER_RID, 3.9, 450, "online", "Sneha L."); markReady(s, id); advanceDelivery(s, id); advanceDelivery(s, id); }
  { const id = order(99001, 2.2, 280, "online", "Hari K."); markReady(s, id); }
  { order(OWNER_RID, 4.4, 600, "online", "Gautham V."); }
  // 6. Credit utilisation: Paragon's low balance draws on approved credit.
  { const id = order(99001, 8.4, 760, "online", "Laila H."); markReady(s, id); advanceDelivery(s, id); }
  // 7. Insufficient balance at Rahmath (no credit) → funding failed, waiting for recharge or own rider.
  { const a = order(99002, 6.0, 420, "cash", "Muneer P."); const b = order(99002, 3.0, 240, "cash", "Sanjay D."); markReady(s, a); advanceDelivery(s, a); markReady(s, b); }
  // 8. Booking rejected → manual fallback.
  s.scenarios.booking_rejected = true; { const id = order(99050, 4.0, 500, "online", "Kevin J."); markReady(s, id); s.scenarios.booking_rejected = false; switchToManual(s, id, "system"); }
  s.scenarios.booking_rejected = false;
  // 9. Cancellations.
  { const id = order(OWNER_RID, 3.0, 350, "online", "Aisha R."); markReady(s, id); advanceDelivery(s, id); cancelDelivery(s, id, "customer", "system"); }
  { const id = order(99001, 3.6, 410, "online", "Bibin C."); markReady(s, id); cancelDelivery(s, id, "porter", "system"); }
  // Credit applications.
  applyForCredit(s, 99002, rupees(3000), "Weekend lunch rush needs delivery float while we grow online orders.");
  applyForCredit(s, 99050, rupees(5000), "Second branch opening at Kakkanad.");
  return s;
  function job(id: number) { return s.jobs.find((j) => j.order_id === id)!; }
}

let cache: LState | null = null;
export function loadLogistics(): LState {
  if (cache) return cache;
  try { const raw = localStorage.getItem(KEY); if (raw) { cache = JSON.parse(raw) as LState; return cache; } } catch { /* fall through */ }
  cache = seedState();
  saveLogistics(cache);
  return cache;
}
export function saveLogistics(s: LState) { cache = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full */ } }
export function resetLogistics() { cache = null; try { localStorage.removeItem(KEY); } catch { /* ignore */ } return loadLogistics(); }
