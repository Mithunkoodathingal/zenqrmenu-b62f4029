import { http } from "./client";
import type { Staff } from "./types";

export const staffApiRaw = {
  list: () => http.get<Staff[] | { staff: Staff[] }>("/api/staff/"),
  create: (payload: Record<string, unknown> | FormData) => http.post<Staff>("/api/staff/create/", payload),
  get: (id: number | string) => http.get<Staff | { staff: Staff }>(`/api/staff/${id}/`),
  update: (id: number | string, payload: Record<string, unknown> | FormData) =>
    http.patch<Staff>(`/api/staff/${id}/update/`, payload),
  remove: (id: number | string) => http.delete(`/api/staff/${id}/delete/`),
  /** clock_in | clock_out | start_break | end_break */
  shift: (id: number | string, action: "clock_in" | "clock_out" | "start_break" | "end_break") =>
    http.patch<Staff>(`/api/staff/${id}/shift/`, { action }),
  shiftSchedule: (id: number | string, payload: Record<string, unknown>) =>
    http.patch(`/api/staff/${id}/shift-schedule/`, payload),
  getRole: (id: number | string) => http.get(`/api/staff/${id}/role/`),
  setRole: (id: number | string, payload: Record<string, unknown>) =>
    http.patch(`/api/staff/${id}/role/`, payload),
};
