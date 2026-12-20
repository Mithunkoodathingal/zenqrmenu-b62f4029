import { describe, it, expect } from "vitest";
import { normalizeWorkingHours, toServerWorkingHours, isRestaurantOpen, DEFAULT_WORKING_HOURS } from "@live/lib/workingHours";

const djangoDefault = {
  monday: { is_open: true, open: "09:00", close: "22:00" },
  tuesday: { is_open: true, open: "09:00", close: "22:00" },
  wednesday: { is_open: true, open: "09:00", close: "22:00" },
  thursday: { is_open: true, open: "09:00", close: "22:00" },
  friday: { is_open: true, open: "09:00", close: "22:00" },
  saturday: { is_open: true, open: "09:00", close: "22:00" },
  sunday: { is_open: false, open: "09:00", close: "22:00" },
};

describe("working hours from the Django server", () => {
  it("reads the server's monday/is_open/open/close shape", () => {
    const h = normalizeWorkingHours(djangoDefault)!;
    expect(h.mon).toEqual({ open: true, opens: "09:00", closes: "22:00" });
    expect(h.sun.open).toBe(false);
    expect(h.holidays).toEqual([]);
  });

  it("fills every day when the server returns an empty object", () => {
    const h = normalizeWorkingHours({})!;
    expect(h.mon).toEqual(DEFAULT_WORKING_HOURS.mon);
    expect(h.holidays).toEqual([]);
  });

  it("saves in the server's shape and reads back identically", () => {
    const server = toServerWorkingHours(normalizeWorkingHours(djangoDefault)!);
    expect(server.sunday).toEqual({ is_open: false, open: "09:00", close: "22:00" });
    expect(normalizeWorkingHours(server)).toEqual(normalizeWorkingHours(djangoDefault));
  });

  it("treats Sunday as closed with the server default", () => {
    const sunday = new Date(2026, 10, 8, 12, 0); // Sun 8 Nov 2026, noon
    expect(isRestaurantOpen(djangoDefault as never, sunday).open).toBe(false);
  });
});
