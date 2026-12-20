/**
 * Who may open and change what in the restaurant portal. One place for the role rules so the
 * menus, the page guards and the demo server agree. The real server must enforce the same rules;
 * this file only decides what the screens offer.
 */

/** Dashboard tabs each staff role may open. Owners see everything. */
export const ROLE_TABS: Record<string, string[]> = {
  manager: ["overview", "orders", "dispatch", "menu", "kitchen", "qr", "inventory", "recipes", "partners", "staff", "reviews", "coupons", "notifications", "analytics", "payment-history", "receipts", "wallet"],
  chef: ["kitchen"],
  kitchen: ["kitchen"],
  cashier: ["orders", "payment-history", "receipts"],
  waiter: ["orders", "qr"],
  delivery_manager: ["dispatch", "partners", "wallet"],
  inventory_manager: ["inventory", "recipes"],
  delivery: [],
};

/** Undefined = no restriction (owner, or no staff identity supplied by the server). */
export function tabsForRole(role?: string): string[] | undefined {
  if (!role || role === "owner") return undefined;
  return ROLE_TABS[role.toLowerCase()] ?? [];
}

/** Where a person lands right after signing in. */
export function homeForRole(role?: string): string {
  switch ((role ?? "owner").toLowerCase()) {
    case "delivery": return "/staff/deliveries";
    case "chef": case "kitchen": return "/kitchen";
    case "owner": return "/dashboard";
    default: { const first = ROLE_TABS[(role ?? "").toLowerCase()]?.[0]; return first ? `/dashboard?tab=${first}` : "/staff"; }
  }
}

/** Dashboard tabs whose lists belong to one branch, so the branch picker applies to them. */
export const BRANCH_TABS = ["overview", "orders", "dispatch", "kitchen", "qr", "inventory", "recipes", "partners", "staff", "reviews", "notifications", "analytics", "payment-history", "receipts"];
/** Tabs that always need one specific branch (stock is counted per branch). */
export const SINGLE_BRANCH_TABS = ["inventory", "recipes"];

/** Path prefixes each role may write to (create, edit, delete). Reading follows the tabs above. */
const WRITE: Record<string, string[]> = {
  manager: ["/menu/api/orders/", "/kds/", "/menu/api/items/", "/menu/api/categories/", "/menu/api/tables/", "/menu/api/inventory/", "/api/recipes/", "/api/coupons/", "/api/reviews/", "/api/delivery-partners/", "/api/orders/", "/api/delivery/", "/menu/api/notifications/", "/payments/orders/", "/api/staff/"],
  chef: ["/kds/", "/menu/api/orders/"],
  kitchen: ["/kds/", "/menu/api/orders/"],
  cashier: ["/menu/api/orders/", "/payments/orders/"],
  waiter: ["/menu/api/orders/"],
  delivery_manager: ["/api/delivery-partners/", "/api/orders/", "/api/delivery/", "/menu/api/orders/"],
  inventory_manager: ["/menu/api/inventory/", "/api/recipes/"],
};
/** Everyone signed in may do these (sign out, clock in/out, mark alerts read). */
const ANYONE = ["/api/logout/", "/api/login/", "/api/auth/", "/api/staff/login/", "/menu/api/notifications/read-all/"];
/** Managers handle shifts but never create, remove or re-role staff, and never touch sign-in secrets. */
const MANAGER_STAFF = /^\/api\/staff\/\d+\/shift\/$/;

export function canWrite(role: string, path: string): boolean {
  const r = role.toLowerCase();
  if (r === "owner") return true;
  if (ANYONE.some((p) => path.startsWith(p))) return true;
  if (path.startsWith("/api/staff/")) return r === "manager" && MANAGER_STAFF.test(path);
  return (WRITE[r] ?? []).some((p) => path.startsWith(p));
}
/** A rider may only act on deliveries. */
export const ridersOnly = (path: string) => path.startsWith("/api/delivery/") || ANYONE.some((p) => path.startsWith(p));
