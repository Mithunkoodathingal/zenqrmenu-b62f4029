/** Navigation presentation only. Django remains responsible for authorization. */
export const STAFF_DESTINATIONS: Record<string, { label: string; to: string }[]> = {
  owner: [{ label: "Restaurant portal", to: "/dashboard" }],
  manager: [{ label: "Orders", to: "/dashboard?tab=orders" }, { label: "Kitchen", to: "/kitchen" }, { label: "Menu", to: "/dashboard?tab=menu" }, { label: "Inventory", to: "/dashboard?tab=inventory" }],
  chef: [{ label: "Kitchen", to: "/kitchen" }],
  kitchen: [{ label: "Kitchen", to: "/kitchen" }],
  cashier: [{ label: "Orders", to: "/dashboard?tab=orders" }, { label: "Receipts", to: "/dashboard?tab=receipts" }],
  waiter: [{ label: "Orders", to: "/dashboard?tab=orders" }],
  delivery: [{ label: "My deliveries", to: "/staff/deliveries" }],
  delivery_manager: [{ label: "Delivery management", to: "/dashboard?tab=dispatch" }, { label: "Delivery partners", to: "/dashboard?tab=partners" }],
  inventory_manager: [{ label: "Inventory", to: "/dashboard?tab=inventory" }, { label: "Recipes", to: "/dashboard?tab=recipes" }],
};

const ROLE_TABS: Record<string, string[]> = {
  manager: ["overview", "orders", "menu", "kitchen", "inventory", "recipes", "analytics", "coupons", "payment-history"],
  chef: ["kitchen"], kitchen: ["kitchen"],
  cashier: ["orders", "payment-history", "receipts"], waiter: ["orders"],
  delivery_manager: ["dispatch", "partners"], inventory_manager: ["inventory", "recipes"],
};
/** Undefined means an existing owner endpoint has not supplied a staff identity; do not invent one. */
export function portalTabsForRole(role?: string): string[] | undefined {
  if (!role || role === "owner") return undefined;
  return ROLE_TABS[role.toLowerCase()] ?? [];
}