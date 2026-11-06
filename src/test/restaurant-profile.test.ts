import { describe, it, expect } from "vitest";
import { parseCuisines, isGoogleBusinessUrl } from "@/lib/restaurantApi";

describe("restaurant profile rules", () => {
  it("parses comma-separated cuisines without duplicates", () => {
    expect(parseCuisines("Kerala, Chinese , kerala,")).toEqual(["Kerala", "Chinese"]);
  });
  it("accepts Google Maps share links only", () => {
    expect(isGoogleBusinessUrl("https://maps.app.goo.gl/abc")).toBe(true);
    expect(isGoogleBusinessUrl("https://www.google.com/maps/place/x")).toBe(true);
    expect(isGoogleBusinessUrl("https://evil.com/google.com")).toBe(false);
    expect(isGoogleBusinessUrl("http://maps.app.goo.gl/abc")).toBe(false);
  });
});
