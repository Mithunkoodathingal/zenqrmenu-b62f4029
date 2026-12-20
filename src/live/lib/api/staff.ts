// Staff service — wired to the Django backend `/api/staff/` and `/staff/` routes.
import { staffApiRaw } from "@live/api/staff";
import { attendanceApi, breaksApi } from "@live/api/attendance";
import type { Staff } from "@live/api/types";
import { resolveMediaUrl, toFormData } from "@live/api/client";
import { apiClient } from "@live/lib/apiClient";

/** Exactly Staff.ROLE_CHOICES in the Django model. */
export const STAFF_ROLES = [
  "owner", "manager", "chef", "cashier", "waiter", "delivery_manager", "inventory_manager",
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];
export type ShiftStatus = "on_shift" | "off_shift" | "on_break";

export const STAFF_ROLE_PERMISSIONS: Record<StaffRole, string[]> = {
  owner:    ["*"],
  manager:  ["orders.*", "menu.*", "staff.read", "analytics.*", "payments.*", "inventory.*", "coupons.*"],
  chef:     ["orders.read", "orders.update_status", "kds.*"],
  cashier:  ["orders.read", "orders.update_status", "payments.read", "receipts.*"],
  waiter:   ["orders.read", "orders.create", "orders.update_status"],
  delivery_manager:  ["orders.read", "delivery.*"],
  inventory_manager: ["inventory.*", "menu.read"],
};

export interface StaffMember {
  id: number | string;
  name: string;
  employee_id?: string;
  first_name?: string;
  last_name?: string;
  country_code?: string;
  designation?: string;
  email?: string;
  phone?: string;
  role: StaffRole;
  is_active: boolean;
  shift_status?: ShiftStatus;
  last_active_at?: string | null;
  last_login_at?: string | null;
  created_at?: string;
  photo_url?: string | null;
  /** New photo to upload (multipart `profile_photo`). Never sent as JSON. */
  photo?: File | null;
  /** Branch this person works at; null = all branches. */
  branch_id?: number | string | null;
  branch_name?: string | null;
  /** Whether sign-in secrets are set. The secrets themselves are write-only. */
  has_pin?: boolean;
  has_password?: boolean;
  /** Write-only: a new 4-digit quick-access PIN / a new password. */
  pin?: string;
  password?: string;
}

/** Result of a staff or rider sign-in. */
export interface StaffSession {
  success?: boolean; access: string; refresh?: string; error?: string; detail?: string;
  user?: { username: string; email: string };
  staff: { id: number; name: string; role: string; restaurant_id: number; branch_id: number | null; branch_name: string | null };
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
  const a = s as any;
  const name = a.full_name ?? s.name ?? [a.first_name, a.last_name].filter(Boolean).join(" ");
  const [first, ...rest] = String(name).trim().split(/\s+/);
  return {
    id: s.id,
    name,
    employee_id: a.employee_id,
    first_name: a.first_name ?? first ?? "",
    last_name: a.last_name ?? rest.join(" "),
    designation: a.designation,
    email: s.email,
    phone: s.phone,
    role: (s.role as StaffRole) ?? "cashier",
    is_active: s.is_active ?? true,
    shift_status: ((a.staff_status ?? s.shift_status) as ShiftStatus) ?? undefined,
    created_at: s.created_at,
    branch_id: a.branch_id ?? a.branch ?? null,
    branch_name: a.branch_name ?? null,
    has_pin: !!a.has_pin,
    has_password: !!a.has_password,
    last_login_at: a.last_login_at ?? null,
    photo_url: resolveMediaUrl(a.profile_photo ?? a.photo ?? null),
  };
}

/** Maps the form to StaffSerializer field names; only sends fields that were set. */
export function toStaffPayload(p: Partial<StaffMember>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const str = (v?: string) => (typeof v === "string" ? v.trim() : v);
  if (p.first_name !== undefined) out.first_name = str(p.first_name);
  if (p.last_name !== undefined) out.last_name = str(p.last_name);
  if (p.employee_id !== undefined) out.employee_id = str(p.employee_id)?.toUpperCase();
  if (p.phone !== undefined) out.phone = str(p.phone);
  if (p.country_code !== undefined) out.country_code = str(p.country_code);
  if (p.email !== undefined) out.email = str(p.email);
  if (p.designation !== undefined) out.designation = str(p.designation);
  if (p.role !== undefined) out.role = p.role;
  if (p.is_active !== undefined) out.is_active = p.is_active;
  if (p.branch_id !== undefined) out.branch = p.branch_id === null || p.branch_id === "" ? "all" : p.branch_id;
  // Secrets are only sent when the owner types a new one.
  if (p.pin) out.pin = p.pin;
  if (p.password) out.password = p.password;
  return out;
}

/** JSON normally; multipart (with `profile_photo`) when a new photo is attached. */
export function toStaffRequest(p: Partial<StaffMember>): Record<string, unknown> | FormData {
  const body = toStaffPayload(p);
  if (!p.photo) return body;
  return toFormData({ ...body, profile_photo: p.photo });
}

const SHIFT_ACTION: Record<ShiftStatus, "clock_in" | "clock_out" | "start_break" | "end_break"> = {
  on_shift: "clock_in",
  off_shift: "clock_out",
  on_break: "start_break",
};

export const staffApi = {
  /** Staff and riders sign in with their phone number or employee ID and the PIN or password the owner set. */
  login: (identifier: string, secret: string) =>
    apiClient.post<StaffSession>("/api/staff/login/", { identifier: identifier.trim(), secret }, { auth: false }),
  list: async () => unwrapStaff(await staffApiRaw.list()).map(mapStaff),
  create: (payload: Partial<StaffMember>) => staffApiRaw.create(toStaffRequest(payload)),
  update: (id: string | number, payload: Partial<StaffMember>) =>
    staffApiRaw.update(id, toStaffRequest(payload)),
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
