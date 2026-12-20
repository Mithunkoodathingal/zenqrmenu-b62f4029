import type { DOrder } from "./db";

export type DispatchState = "waiting" | "booked" | "manual_required" | "assigned" | "out_for_delivery" | "delivered" | "cancelled";
export interface DemoDispatch {
  order_id: number; provider: "own" | "porter"; state: DispatchState;
  scenario: "success" | "failure" | "timeout"; quote: number | null; booking_id?: string; otp?: string;
  events: { state: DispatchState; at: string }[];
}
const KEY = "zen_demo_dispatch";
const read = (): Record<number, DemoDispatch> => {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
};
const save = (rows: Record<number, DemoDispatch>) => localStorage.setItem(KEY, JSON.stringify(rows));
function transition(row: DemoDispatch, state: DispatchState) {
  if (row.state === state) return;
  row.state = state; row.events.push({ state, at: new Date().toISOString() });
}
export function getDemoDispatch(id: number): DemoDispatch | undefined { return read()[id]; }
export function selectDemoProvider(order: DOrder, provider: "own" | "porter", scenario: DemoDispatch["scenario"]) {
  if (order.order_type !== "delivery" || ["completed", "cancelled"].includes(order.status)) throw new Error("Choose an active delivery order.");
  const rows = read(); const old = rows[order.id];
  if (old && ["booked", "assigned", "out_for_delivery"].includes(old.state)) throw new Error("A delivery is already assigned.");
  rows[order.id] = { order_id: order.id, provider, scenario, state: "waiting", quote: provider === "porter" ? 65 : null, events: [{ state: "waiting", at: new Date().toISOString() }] };
  save(rows); syncDemoDispatch(order);
}
/** Called by the demo order transition, not by a mounted screen; repeated Ready is idempotent. */
export function syncDemoDispatch(order: DOrder) {
  const rows = read();
  if (!rows[order.id] && order.delivery_partner && order.order_type === "delivery") rows[order.id] = { order_id: order.id, provider: "own", scenario: "success", quote: null, state: "waiting", events: [] };
  const row = rows[order.id]; if (!row) return;
  if (order.status === "cancelled") transition(row, "cancelled");
  else if (order.handover_confirmed_at) transition(row, "delivered");
  else if (order.status === "ready" && row.provider === "porter" && row.state === "waiting") {
    if (row.scenario === "success") { row.booking_id = `PORTER-DEMO-${order.id}`; row.otp = String(1000 + ((order.id * 7919 + 13) % 9000)); transition(row, "booked"); }
    else transition(row, "manual_required");
  }
  if (order.delivery_partner && ["waiting", "manual_required"].includes(row.state)) { row.provider = "own"; row.quote = null; transition(row, "assigned"); }
  save(rows);
}
export function startDemoTrip(order: DOrder) {
  syncDemoDispatch(order);
  const rows = read(); const row = rows[order.id];
  if (!row || order.status !== "ready" || !["booked", "assigned"].includes(row.state)) throw new Error("Food must be ready and a rider assigned before departure.");
  transition(row, "out_for_delivery"); save(rows);
}