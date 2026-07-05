import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  list: "/menu/api/staff/",
  detail: (id: string | number) => `/menu/api/staff/${id}/`,
  roles: "/menu/api/staff/roles/",
};

export type StaffRole = "owner" | "manager" | "cashier" | "kitchen" | "delivery";

export const STAFF_ROLE_PERMISSIONS: Record<StaffRole, string[]> = {
  owner:    ["*"],
  manager:  ["orders.*", "menu.*", "staff.read", "analytics.*", "payments.*", "inventory.*", "coupons.*"],
  cashier:  ["orders.read", "orders.update_status", "payments.read", "receipts.*"],
  kitchen:  ["orders.read", "orders.update_status", "kds.*"],
  delivery: ["orders.read", "delivery.*"],
};

export interface StaffMember {
  id: number | string;
  name: string;
  email?: string;
  phone?: string;
  role: StaffRole;
  is_active: boolean;
  last_active_at?: string | null;
  created_at?: string;
}

export const staffApi = {
  list: () => apiClient.get<StaffMember[]>(P.list),
  create: (payload: Partial<StaffMember>) => apiClient.post<StaffMember>(P.list, payload),
  update: (id: string | number, payload: Partial<StaffMember>) =>
    apiClient.patch<StaffMember>(P.detail(id), payload),
  remove: (id: string | number) => apiClient.delete<void>(P.detail(id)),
};

export function hasPermission(role: StaffRole, perm: string) {
  const grants = STAFF_ROLE_PERMISSIONS[role] || [];
  return grants.some((g) => g === "*" || g === perm || (g.endsWith(".*") && perm.startsWith(g.slice(0, -2))));
}
