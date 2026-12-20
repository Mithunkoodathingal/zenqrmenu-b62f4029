import type { CartItem } from "@live/context/CartContext";
import type { ScheduleChoice } from "@live/components/customer/ScheduledOrderPicker";

/** Cart lines in the shape the server's order create expects. */
export function cartToOrderItems(items: CartItem[]) {
  return items.map((i) => ({
    food_item_id: Number(i.id),
    quantity: i.quantity,
    selected_addons_ids: (i.addons ?? []).map((a) => Number(a.id)).filter((n) => Number.isFinite(n)),
  }));
}

export function scheduleToIso(s: ScheduleChoice): string | undefined {
  if (s.mode !== "later" || !s.date || !s.time) return undefined;
  const d = new Date(`${s.date}T${s.time}`);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}
