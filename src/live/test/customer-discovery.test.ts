import { describe, it, expect, vi, afterEach } from "vitest";
import { canUseCustomerBenefits } from "@live/lib/customerRules";
import { couponsApi } from "@live/lib/api/coupons";
import { reviewsApi } from "@live/lib/api/reviews";
import { validSchedule, tipRecipient, nextAvailableSlot } from "@live/lib/fulfillment";
import { DEFAULT_WORKING_HOURS } from "@live/lib/workingHours";

afterEach(() => { vi.useRealTimers(); localStorage.clear(); });
describe("Customer-only benefits", () => {
  it("does not grant coupons or reviews to guests", () => {
    expect(canUseCustomerBenefits(null)).toBe(false);
    expect(canUseCustomerBenefits({ access: "token", customer: { email_verified: true } })).toBe(true);
    expect(canUseCustomerBenefits({ access: "token", customer: { email_verified: false } })).toBe(false);
  });
  it("rejects a guest coupon before making a request", async () => {
    localStorage.clear(); const fetch = vi.spyOn(globalThis, "fetch");
    await expect(couponsApi.validate("OFFER", 500, 1)).rejects.toThrow("Sign in");
    expect(fetch).not.toHaveBeenCalled(); fetch.mockRestore();
  });
  it("rejects guest review submission before making a request", async () => {
    localStorage.clear();
    await expect(reviewsApi.submit(1, { rating: 5, order_id: 1 })).rejects.toThrow("Sign in");
  });
});
describe("Published hours and fulfillment", () => {
  it("offers the next available pickup or delivery time outside hours", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 6, 7, 0));
    expect(nextAvailableSlot(DEFAULT_WORKING_HOURS)).toEqual({ mode: "later", date: "2026-11-06", time: "09:00" });
  });
  it("accepts a scheduled slot while closed but rejects ASAP and out-of-hours slots", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 6, 7, 0));
    expect(validSchedule(DEFAULT_WORKING_HOURS, { mode: "asap" })).toBe(false);
    expect(validSchedule(DEFAULT_WORKING_HOURS, { mode: "later", date: "2026-11-06", time: "09:00" })).toBe(true);
    expect(validSchedule(DEFAULT_WORKING_HOURS, { mode: "later", date: "2026-11-06", time: "23:00" })).toBe(false);
  });
  it("routes delivery tips to the driver and pickup tips to the restaurant", () => {
    expect(tipRecipient("delivery")).toBe("driver");
    expect(tipRecipient("pickup")).toBe("restaurant");
  });
});