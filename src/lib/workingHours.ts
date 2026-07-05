// Weekly schedule + holiday logic. Backend `working_hours` shape:
//   { mon: { open: true, opens: "09:00", closes: "22:00" }, ... , holidays: ["2025-12-25"] }
// UI reads/writes this JSON so any backend change stays localized.

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export const WEEKDAYS: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const WEEKDAY_LABELS: Record<Weekday, string> = {
  mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday",
  fri: "Friday", sat: "Saturday", sun: "Sunday",
};

export interface DaySchedule {
  open: boolean;
  opens: string; // "HH:MM"
  closes: string; // "HH:MM"
}

export interface WorkingHours {
  mon: DaySchedule; tue: DaySchedule; wed: DaySchedule;
  thu: DaySchedule; fri: DaySchedule; sat: DaySchedule; sun: DaySchedule;
  /** ISO dates YYYY-MM-DD */
  holidays: string[];
  timezone?: string;
}

export const DEFAULT_DAY: DaySchedule = { open: true, opens: "09:00", closes: "22:00" };
export const DEFAULT_WORKING_HOURS: WorkingHours = {
  mon: { ...DEFAULT_DAY }, tue: { ...DEFAULT_DAY }, wed: { ...DEFAULT_DAY },
  thu: { ...DEFAULT_DAY }, fri: { ...DEFAULT_DAY }, sat: { ...DEFAULT_DAY },
  sun: { ...DEFAULT_DAY }, holidays: [],
};

const JS_TO_KEY: Weekday[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}
function pad(n: number) { return n.toString().padStart(2, "0"); }
function isoDate(d: Date) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }

export function isRestaurantOpen(hours: WorkingHours | null | undefined, now = new Date()): {
  open: boolean;
  reason?: "holiday" | "closed_today" | "before_open" | "after_close" | "open";
  nextOpen?: Date;
} {
  if (!hours) return { open: true, reason: "open" }; // fail open when unknown
  const today = isoDate(now);
  if (hours.holidays?.includes(today)) {
    return { open: false, reason: "holiday", nextOpen: findNextOpen(hours, now) };
  }
  const key = JS_TO_KEY[now.getDay()];
  const day = hours[key];
  if (!day?.open) return { open: false, reason: "closed_today", nextOpen: findNextOpen(hours, now) };
  const cur = now.getHours() * 60 + now.getMinutes();
  if (cur < toMinutes(day.opens)) return { open: false, reason: "before_open", nextOpen: setTimeOnDate(now, day.opens) };
  if (cur >= toMinutes(day.closes)) return { open: false, reason: "after_close", nextOpen: findNextOpen(hours, addDays(now, 1)) };
  return { open: true, reason: "open" };
}

function setTimeOnDate(base: Date, hhmm: string) {
  const d = new Date(base);
  const [h, m] = hhmm.split(":").map(Number);
  d.setHours(h ?? 0, m ?? 0, 0, 0);
  return d;
}
function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }

export function findNextOpen(hours: WorkingHours, from: Date): Date | undefined {
  for (let i = 0; i < 8; i++) {
    const d = addDays(from, i);
    if (hours.holidays?.includes(isoDate(d))) continue;
    const key = JS_TO_KEY[d.getDay()];
    const day = hours[key];
    if (!day?.open) continue;
    const opensAt = setTimeOnDate(d, day.opens);
    if (i === 0 && opensAt < from) {
      const closesAt = setTimeOnDate(d, day.closes);
      if (from < closesAt) return from;
      continue;
    }
    return opensAt;
  }
  return undefined;
}

/** Generate half-hour pickup/delivery slots between opens and closes for a given date. */
export function generateSlots(hours: WorkingHours, date: Date, stepMinutes = 30, leadMinutes = 30): string[] {
  const key = JS_TO_KEY[date.getDay()];
  const day = hours[key];
  if (!day?.open || hours.holidays?.includes(isoDate(date))) return [];
  const start = toMinutes(day.opens);
  const end = toMinutes(day.closes);
  const now = new Date();
  const earliest = isoDate(date) === isoDate(now)
    ? now.getHours() * 60 + now.getMinutes() + leadMinutes
    : start;
  const from = Math.max(start, Math.ceil(earliest / stepMinutes) * stepMinutes);
  const slots: string[] = [];
  for (let t = from; t + stepMinutes <= end; t += stepMinutes) {
    slots.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
  }
  return slots;
}
