// Staff service — wired to the Django backend `/api/staff/` and `/staff/` routes.
import { staffApiRaw } from "@/api/staff";
import { attendanceApi, breaksApi } from "@/api/attendance";
import type { Staff } from "@/api/types";

export type StaffRole = "owner" | "manager" | "cashier" | "kitchen" | "delivery";
export type ShiftStatus = "on_shift" | "off_shift" | "on_break";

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
  shift_status?: ShiftStatus;
  last_active_at?: string | null;
  last_login_at?: string | null;
  created_at?: string;
}

export interface StaffActivityEntry {
  id: number | string;
  staff_id: number | string;
  staff_name: string;
  action: string;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

function unwrapStaff(res: unknown): Staff[] {
  if (Array.isArray(res)) return res as Staff[];
  const r = res as { staff?: Staff[]; results?: Staff[] };
  return r?.staff ?? r?.results ?? [];
}

function mapStaff(s: Staff): StaffMember {
  return {
    id: s.id,
    name: s.name ?? s.full_name ?? "",
    email: s.email,
    phone: s.phone,
    role: (s.role as StaffRole) ?? "cashier",
    is_active: s.is_active ?? true,
    shift_status: (s.shift_status as ShiftStatus) ?? undefined,
    created_at: s.created_at,
  };
}

const SHIFT_ACTION: Record<ShiftStatus, "clock_in" | "clock_out" | "start_break" | "end_break"> = {
  on_shift: "clock_in",
  off_shift: "clock_out",
  on_break: "start_break",
};

export const staffApi = {
  list: async () => unwrapStaff(await staffApiRaw.list()).map(mapStaff),
  create: (payload: Partial<StaffMember>) => staffApiRaw.create(payload as Record<string, unknown>),
  update: (id: string | number, payload: Partial<StaffMember>) =>
    staffApiRaw.update(id, payload as Record<string, unknown>),
  remove: (id: string | number) => staffApiRaw.remove(id),
  setShift: (id: string | number, status: ShiftStatus) =>
    staffApiRaw.shift(id, SHIFT_ACTION[status]),
  setRole: (id: string | number, role: StaffRole) => staffApiRaw.setRole(id, { role }),

  /** Activity is derived from the backend attendance + break records. */
  activity: async (params?: { staff_id?: string | number }): Promise<StaffActivityEntry[]> => {
    const [att, brk] = await Promise.all([
      attendanceApi.list(params?.staff_id ? { staff_id: params.staff_id } : undefined),
      breaksApi.list(),
    ]);
    const attRows = Array.isArray(att) ? att : (att as any)?.attendance ?? (att as any)?.results ?? [];
    const brkRows = Array.isArray(brk) ? brk : (brk as any)?.breaks ?? (brk as any)?.results ?? [];
    const entries: StaffActivityEntry[] = [];
    for (const a of attRows) {
      if (a.clock_in)
        entries.push({ id: `a-in-${a.id}`, staff_id: a.staff, staff_name: a.staff_name ?? "", action: "shift_start", created_at: a.clock_in });
      if (a.clock_out)
        entries.push({ id: `a-out-${a.id}`, staff_id: a.staff, staff_name: a.staff_name ?? "", action: "shift_end", created_at: a.clock_out });
    }
    for (const b of brkRows) {
      if (params?.staff_id && String(b.staff) !== String(params.staff_id)) continue;
      if (b.break_start)
        entries.push({ id: `b-s-${b.id}`, staff_id: b.staff, staff_name: b.staff_name ?? "", action: "break_start", created_at: b.break_start });
      if (b.break_end)
        entries.push({ id: `b-e-${b.id}`, staff_id: b.staff, staff_name: b.staff_name ?? "", action: "break_end", created_at: b.break_end });
    }
    return entries.sort((x, y) => +new Date(y.created_at) - +new Date(x.created_at));
  },
};

export function hasPermission(role: StaffRole, perm: string) {
  const grants = STAFF_ROLE_PERMISSIONS[role] || [];
  return grants.some((g) => g === "*" || g === perm || (g.endsWith(".*") && perm.startsWith(g.slice(0, -2))));
}
