/** Share the current deployment, not a rebrand-derived or legacy hardcoded host. */
export function serviceMenuPath(restaurantId: number, mode: "pickup" | "delivery", menuTableId: number) {
  return `/menu?${new URLSearchParams({ restaurant: String(restaurantId), table: String(menuTableId), service: mode })}`;
}