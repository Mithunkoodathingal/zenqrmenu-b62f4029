/**
 * One mapping from whatever the server (or demo) calls an order's state to the
 * stages diners see. Used by the table menu, the tracking page and My account,
 * so all three always show the same step for the same order.
 */
export type OrderStage =
  | "pending" | "confirmed" | "preparing" | "ready"
  | "picked_up" | "out_for_delivery" | "delivered" | "completed" | "cancelled";

const ALIASES: Record<string, OrderStage> = {
  pending: "pending", received: "pending", placed: "pending", new: "pending",
  confirmed: "confirmed", accepted: "confirmed",
  preparing: "preparing", in_progress: "preparing", cooking: "preparing",
  ready: "ready", ready_for_pickup: "ready",
  picked_up: "picked_up", collected: "picked_up",
  out_for_delivery: "out_for_delivery", on_the_way: "out_for_delivery",
  delivered: "delivered", served: "completed", completed: "completed",
  cancelled: "cancelled", canceled: "cancelled", rejected: "cancelled",
};

/** Normalise a raw status. `status` wins; `kitchen_status` is a fallback only when `status` is unknown. */
export function toStage(status?: string | null, kitchenStatus?: string | null): OrderStage {
  const s = ALIASES[String(status ?? "").toLowerCase().trim()];
  if (s) return s;
  return ALIASES[String(kitchenStatus ?? "").toLowerCase().trim()] ?? "pending";
}

export type OrderKind = "dinein" | "pickup" | "delivery";
export const kindOf = (t?: string | null): OrderKind =>
  t === "delivery" ? "delivery" : t === "pickup" || t === "takeaway" ? "pickup" : "dinein";

/** Steps shown for each kind of order, with diner-facing wording. */
export function stagesFor(kind: OrderKind): { key: OrderStage; label: string }[] {
  const base = [
    { key: "pending" as const, label: "Order Received" },
    { key: "confirmed" as const, label: "Confirmed" },
    { key: "preparing" as const, label: "Preparing" },
  ];
  if (kind === "delivery") return [...base,
    { key: "ready", label: "Ready" }, { key: "out_for_delivery", label: "Out for Delivery" }, { key: "delivered", label: "Delivered" }];
  if (kind === "pickup") return [...base,
    { key: "ready", label: "Ready for pickup" }, { key: "completed", label: "Collected" }];
  return [...base, { key: "ready", label: "Ready to serve" }, { key: "completed", label: "Served" }];
}

/** Index of the stage in `stagesFor(kind)`; -1 for cancelled. Later stages map forward sensibly. */
export function stageIndex(stage: OrderStage, kind: OrderKind): number {
  if (stage === "cancelled") return -1;
  const list = stagesFor(kind).map((s) => s.key);
  const i = list.indexOf(stage);
  if (i >= 0) return i;
  // e.g. "completed" on a delivery, or "picked_up" on pickup → last/next steps
  if (stage === "completed" || stage === "delivered") return list.length - 1;
  if (stage === "picked_up") return kind === "pickup" ? list.length - 1 : list.indexOf("out_for_delivery");
  if (stage === "out_for_delivery") return list.length - 2;
  return 0;
}

/**
 * Pickup/delivery orders stay "active" (shown with live tracking in My account)
 * until the handover code has been confirmed. Dine-in orders end when served.
 */
export function isActiveOrder(o: { status?: string | null; kitchen_status?: string | null; order_type?: string | null; handover_confirmed?: boolean | null; handover_confirmed_at?: string | null }): boolean {
  const stage = toStage(o.status, o.kitchen_status);
  if (stage === "cancelled") return false;
  const kind = kindOf(o.order_type);
  if (kind === "dinein") return stage !== "completed" && stage !== "delivered";
  const confirmed = o.handover_confirmed ?? (o.handover_confirmed_at != null ? true : null);
  // Server didn't say: trust a final status (the server only sets it after the code check).
  if (confirmed === null) return stage !== "completed" && stage !== "delivered";
  return !confirmed;
}
