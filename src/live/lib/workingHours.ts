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
/** Demo restaurants stay open around the clock so visitors can order at any hour. */
const DEMO_DAY: DaySchedule = { open: true, opens: "00:00", closes: "23:59" };
export const DEMO_WORKING_HOURS: WorkingHours = {
  mon: { ...DEMO_DAY }, tue: { ...DEMO_DAY }, wed: { ...DEMO_DAY },
  thu: { ...DEMO_DAY }, fri: { ...DEMO_DAY }, sat: { ...DEMO_DAY },
  sun: { ...DEMO_DAY }, holidays: [],
};

export const DEFAULT_WORKING_HOURS: WorkingHours = {
  mon: { ...DEFAULT_DAY }, tue: { ...DEFAULT_DAY }, wed: { ...DEFAULT_DAY },
  thu: { ...DEFAULT_DAY }, fri: { ...DEFAULT_DAY }, sat: { ...DEFAULT_DAY },
  sun: { ...DEFAULT_DAY }, holidays: [],
};

const JS_TO_KEY: Weekday[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const LONG_DAY: Record<Weekday, string> = {
  mon: "monday", tue: "tuesday", wed: "wednesday", thu: "thursday",
  fri: "friday", sat: "saturday", sun: "sunday",
};

type RawDay = { open?: unknown; is_open?: unknown; opens?: unknown; closes?: unknown; close?: unknown } | null | undefined;
const isHHMM = (v: unknown): v is string => typeof v === "string" && /^\d{1,2}:\d{2}/.test(v);

function normalizeDay(raw: RawDay): DaySchedule {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_DAY };
  // Django shape: { is_open: bool, open: "HH:MM", close: "HH:MM" }
  // Frontend shape: { open: bool, opens: "HH:MM", closes: "HH:MM" }
  const openFlag = typeof raw.is_open === "boolean" ? raw.is_open
    : typeof raw.open === "boolean" ? raw.open : DEFAULT_DAY.open;
  const opens = isHHMM(raw.opens) ? raw.opens : isHHMM(raw.open) ? raw.open : DEFAULT_DAY.opens;
  const closes = isHHMM(raw.closes) ? raw.closes : isHHMM(raw.close) ? raw.close : DEFAULT_DAY.closes;
  return { open: openFlag, opens: opens.slice(0, 5), closes: closes.slice(0, 5) };
}

/** Accepts the Django shape (monday/is_open/open/close), the frontend shape, or junk; always returns a full schedule. */
export function normalizeWorkingHours(raw: unknown): WorkingHours | null {
  if (!raw || typeof raw !== "object") return null;
  const src = ((raw as Record<string, unknown>).working_hours && typeof (raw as Record<string, unknown>).working_hours === "object"
    ? (raw as Record<string, unknown>).working_hours
    : raw) as Record<string, unknown>;
  const out = { holidays: [] } as unknown as WorkingHours;
  for (const k of WEEKDAYS) out[k] = normalizeDay((src[k] ?? src[LONG_DAY[k]]) as RawDay);
  out.holidays = Array.isArray(src.holidays) ? src.holidays.filter((h): h is string => typeof h === "string") : [];
  if (typeof src.timezone === "string") out.timezone = src.timezone;
  return out;
}

/** Serialize to the Django model's shape so server defaults and saved data stay consistent. */
export function toServerWorkingHours(h: WorkingHours): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of WEEKDAYS) out[LONG_DAY[k]] = { is_open: h[k].open, open: h[k].opens, close: h[k].closes };
  out.holidays = h.holidays ?? [];
  if (h.timezone) out.timezone = h.timezone;
  return out;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}
function pad(n: number) { return n.toString().padStart(2, "0"); }
function isoDate(d: Date) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }

export function isRestaurantOpen(rawHours: WorkingHours | null | undefined, now = new Date()): {
  open: boolean;
  reason?: "holiday" | "closed_today" | "before_open" | "after_close" | "open";
  nextOpen?: Date;
} {
  const hours = normalizeWorkingHours(rawHours);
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

export function findNextOpen(rawHours: WorkingHours, from: Date): Date | undefined {
  const hours = normalizeWorkingHours(rawHours);
  if (!hours) return undefined;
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
export function generateSlots(rawHours: WorkingHours, date: Date, stepMinutes = 30, leadMinutes = 30): string[] {
  const hours = normalizeWorkingHours(rawHours);
  if (!hours) return [];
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
