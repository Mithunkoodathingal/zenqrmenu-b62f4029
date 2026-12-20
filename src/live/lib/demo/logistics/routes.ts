/**
 * Demo handlers for the planned logistics endpoints (see docs/logistics-api.md).
 * Same URLs and shapes the Django service will expose.
 */
import * as L from "./engine";
import { loadLogistics, resetLogistics, saveLogistics, OWNER_RID } from "./store";
import type { DemoRequest, DemoResponse } from "../owner/routes";

const ok = (data: unknown, status = 200): DemoResponse => ({ status, data });
const err = (e: unknown): DemoResponse => e instanceof L.LogisticsError ? { status: e.status, data: { detail: e.message, code: e.code } } : { status: 500, data: { detail: e instanceof Error ? e.message : "Unexpected error" } };
const num = (v: unknown) => Number(v ?? 0);
const paise = (v: unknown) => Math.round(num(v) * 100);

type H = (s: L.LState, b: Record<string, any>, p: string[], q: URLSearchParams) => unknown;
const R: [string, RegExp, H][] = [];
const on = (m: string, path: string, h: H) => R.push([m, new RegExp(`^${path.replace(/\{\w+\}/g, "([^/]+)")}$`), h]);

// Restaurant (owner / manager) — scoped to the signed-in restaurant only.
on("GET", "/api/logistics/wallet/", (s) => L.restaurantView(s, OWNER_RID));
on("POST", "/api/logistics/wallet/recharge/", (s, b) => { L.recharge(s, OWNER_RID, paise(b.amount), String(b.idempotency_key ?? Date.now())); return L.restaurantView(s, OWNER_RID); });
on("POST", "/api/logistics/wallet/credit-applications/", (s, b) => L.applyForCredit(s, OWNER_RID, paise(b.amount), String(b.reason ?? "")));
on("POST", "/api/logistics/orders/{id}/ready/", (s, _b, p) => L.markReady(s, num(p[0])));
on("POST", "/api/logistics/orders/{id}/advance/", (s, _b, p) => L.advanceDelivery(s, num(p[0])));
on("POST", "/api/logistics/orders/{id}/manual/", (s, _b, p) => L.switchToManual(s, num(p[0])));
on("POST", "/api/logistics/orders/{id}/cancel/", (s, b, p) => L.cancelDelivery(s, num(p[0]), b.by === "porter" ? "porter" : "customer"));
// Customer checkout & tracking.
on("POST", "/api/logistics/quote/", (s, b) => { ensureWallet(s, num(b.restaurant_id)); return L.createQuote(s, { restaurant_id: num(b.restaurant_id), distance_km: num(b.distance_km), food_total: paise(b.food_total) }); });
on("GET", "/api/logistics/orders/{id}/public/", (s, _b, p) => {
  // Demo stand-in for Porter's tracking webhooks: the trip moves on every ~15 seconds.
  const j = s.jobs.find((x) => x.order_id === num(p[0]));
  const last = j?.history[j.history.length - 1];
  if (j?.booking && ["assigned", "picked_up", "in_transit"].includes(j.booking.status) && last && Date.now() - Date.parse(last.at) > 15000) { L.advanceDelivery(s, j.order_id); saveLogistics(s); }
  return L.publicTracking(s, num(p[0]));
});
// Super admin.
on("GET", "/api/admin/logistics/state/", (s) => ({ ...s, overview: L.overview(s) }));
on("POST", "/api/admin/logistics/reset/", () => resetLogistics());
on("PATCH", "/api/admin/logistics/scenarios/", (s, b) => { Object.assign(s.scenarios, b); return s.scenarios; });
on("PATCH", "/api/admin/logistics/pricing/", (s, b) => { s.pricing = b as L.Pricing; s.audit.unshift({ id: ++s.seq, at: new Date().toISOString(), actor: "admin", action: "pricing_updated", detail: "Delivery pricing saved" }); return s.pricing; });
on("PUT", "/api/admin/logistics/rate-cards/", (s, b) => { s.rate_cards = b.rate_cards as L.RateCard[]; s.audit.unshift({ id: ++s.seq, at: new Date().toISOString(), actor: "admin", action: "rate_cards_updated", detail: `${s.rate_cards.length} rate card(s) saved` }); return s.rate_cards; });
on("PATCH", "/api/admin/logistics/porter/", (s, b) => { const { central_balance: _c, recharges: _r, ...rest } = b; Object.assign(s.porter, rest); s.audit.unshift({ id: ++s.seq, at: new Date().toISOString(), actor: "admin", action: "porter_config", detail: "Porter configuration saved" }); return s.porter; });
on("POST", "/api/admin/logistics/porter/recharge/", (s, b) => { L.rechargeCentral(s, paise(b.amount), String(b.reference ?? "")); return s.porter; });
on("POST", "/api/admin/logistics/wallets/{rid}/adjust/", (s, b, p) => L.adjustWallet(s, num(p[0]), paise(b.amount), String(b.reason ?? "")));
on("POST", "/api/admin/logistics/wallets/{rid}/status/", (s, b, p) => L.setWalletStatus(s, num(p[0]), b.status === "suspended" ? "suspended" : "active", String(b.reason ?? "")));
on("POST", "/api/admin/logistics/wallets/{rid}/credit/", (s, b, p) => L.setCreditLimit(s, num(p[0]), paise(b.limit), b.expiry || null, b.status ?? "active"));
on("POST", "/api/admin/logistics/credit-applications/{id}/decide/", (s, b, p) => L.decideCredit(s, num(p[0]), b.decision === "approved" ? "approved" : "rejected", { limit: b.limit != null ? paise(b.limit) : undefined, expiry: b.expiry || undefined, note: b.note }));
on("POST", "/api/admin/logistics/orders/{id}/{action}/", (s, b, p) => {
  const id = num(p[0]);
  switch (p[1]) {
    case "ready": return L.markReady(s, id, "admin");
    case "advance": return L.advanceDelivery(s, id);
    case "manual": return L.switchToManual(s, id, "admin");
    case "cancel": return L.cancelDelivery(s, id, b.by === "porter" ? "porter" : "customer", "admin");
    case "transfer": return L.createTransfer(s, id);
    case "settle": return L.settleTransfer(s, id);
    case "cod-settle": return L.recordCodSettlement(s, id, paise(b.amount));
    default: throw new L.LogisticsError("unknown", "Unknown action", 404);
  }
});

const DEMO_NAMES: Record<number, string> = { 99003: "Beach Cafe Kozhikode (Demo)", 99004: "Zain's Hotel (Demo)", 99005: "Hotel Sagar (Demo)", 99006: "Sweet Street Bakery (Demo)" };
/** Demo onboarding: any other demo restaurant gets a prepaid wallet on its first quote. */
function ensureWallet(s: L.LState, rid: number) {
  if (!rid || s.wallets.some((w) => w.restaurant_id === rid)) return;
  s.wallets.push({ restaurant_id: rid, name: DEMO_NAMES[rid] ?? `Restaurant #${rid} (Demo)`, city: "Kozhikode", branches: ["Main"], available: 150000, reserved: 0, outstanding: 0, credit_limit: 0, credit_used: 0, credit_expiry: null, credit_status: "none", status: "active", low_threshold: 50000 });
  s.tx.unshift({ id: ++s.seq, restaurant_id: rid, type: "recharge", amount: 150000, available_after: 150000, reserved_after: 0, credit_used_after: 0, note: "Opening balance (demo)", at: new Date().toISOString(), key: `open:${rid}` });
}

export const isLogisticsPath = (path: string) => path.startsWith("/api/logistics/") || path.startsWith("/api/admin/logistics/");

export function handleLogistics(req: DemoRequest): DemoResponse | null {
  for (const [m, re, h] of R) {
    if (m !== req.method) continue;
    const match = req.path.match(re);
    if (!match) continue;
    const s = loadLogistics();
    const snapshot = JSON.stringify(s);
    try {
      const data = h(s, (req.body ?? {}) as Record<string, any>, match.slice(1), req.query);
      if (req.method !== "GET") saveLogistics(req.path.endsWith("/reset/") ? loadLogistics() : s);
      return ok(data ?? null);
    } catch (e) {
      saveLogistics(JSON.parse(snapshot)); // a failed action changes nothing
      return err(e);
    }
  }
  return null;
}

// ─── Hooks used by the demo order server ─────────────────────────────────────
/** Called when a delivery order is created with a logistics quote; returns the approved delivery charge in rupees. */
export function logisticsAttach(input: { quote_id: number; order_id: number; order_number: string; customer_name: string; payment_method: "online" | "cash"; food_total_rupees: number }): number {
  const s = loadLogistics();
  const j = L.attachOrder(s, { ...input, food_total: Math.round(input.food_total_rupees * 100) });
  saveLogistics(s);
  return j.customer_charge / 100;
}
/** Porter's OTP for a live booking, so the order can show it to the diner as soon as Porter accepts. */
export function logisticsHandoverCode(orderId: number): string | null {
  return L.porterHandoverCode(loadLogistics(), orderId);
}
/** Kitchen/orders status change for an order that has an OrbitDine delivery. */
export function logisticsOnStatus(orderId: number, status: string) {
  const s = loadLogistics();
  if (!s.jobs.some((j) => j.order_id === orderId)) return;
  try {
    if (status === "preparing" || status === "confirmed") L.markPreparing(s, orderId);
    else if (status === "ready") L.markReady(s, orderId);
    else if (status === "cancelled") L.cancelDelivery(s, orderId, "customer");
    saveLogistics(s);
  } catch { /* state stays as it was; the delivery panel shows the reason */ }
}
