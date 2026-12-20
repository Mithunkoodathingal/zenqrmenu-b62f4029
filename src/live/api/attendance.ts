import { http } from "./client";
import type { Attendance, StaffBreak } from "./types";

export const attendanceApi = {
  list: (params?: { staff_id?: number | string; attendance_date?: string }) =>
    http.get<Attendance[] | { attendance: Attendance[] }>("/staff/attendance/", { params }),
  clockIn: (staff_id: number | string) =>
    http.post<Attendance>("/staff/attendance/clock-in/", { staff_id }),
  clockOut: (staff_id: number | string) =>
    http.post<Attendance>("/staff/attendance/clock-out/", { staff_id }),
  update: (attendanceId: number | string, payload: Record<string, unknown>) =>
    http.patch<Attendance>(`/staff/attendance/${attendanceId}/`, payload),
};

export const breaksApi = {
  list: () => http.get<StaffBreak[] | { breaks: StaffBreak[] }>("/staff/breaks/"),
  start: (staff_id: number | string) => http.post<StaffBreak>("/staff/break/start/", { staff_id }),
  end: (staff_id: number | string) => http.post<StaffBreak>("/staff/break/end/", { staff_id }),
};
