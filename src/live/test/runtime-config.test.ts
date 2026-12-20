import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { parseRuntimeConfig, resolveRuntimeConfig, clearDisabledDemoSessions, applyRuntimeConfig, DEMO_OFF } from "@live/lib/runtimeConfig";
import { isDemoEmail, isDemoRestaurant, DEMO_TOKEN } from "@live/lib/demo/demoData";
import { isDemoOwnerSession, DEMO_OWNER_TOKEN } from "@live/lib/demo/owner/db";

const ON = { demo_mode_enabled: true, demo_diner_enabled: true, demo_restaurant_enabled: true, demo_discovery_enabled: true };

describe("runtime demo configuration", () => {
  beforeEach(() => localStorage.clear());
  afterAll(() => applyRuntimeConfig(ON));

  it("rejects invalid server responses", () => {
    expect(parseRuntimeConfig(null)).toBeNull();
    expect(parseRuntimeConfig({ demo_mode_enabled: "true" })).toBeNull();
    expect(parseRuntimeConfig({ ...ON, demo_diner_enabled: 1 })).toBeNull();
  });
  it("master switch off turns every demo off", () => {
    expect(parseRuntimeConfig({ ...ON, demo_mode_enabled: false })).toEqual(DEMO_OFF);
  });
  it("production fails closed when the config cannot be read", () => {
    expect(resolveRuntimeConfig(null, { dev: false })).toEqual(DEMO_OFF);
    expect(resolveRuntimeConfig(null, { dev: false, override: "on" })).toEqual(DEMO_OFF);
  });
  it("development override never beats a server answer", () => {
    expect(resolveRuntimeConfig(null, { dev: true }).demo_mode_enabled).toBe(true);
    expect(resolveRuntimeConfig(null, { dev: true, override: "off" })).toEqual(DEMO_OFF);
    expect(resolveRuntimeConfig(DEMO_OFF, { dev: true })).toEqual(DEMO_OFF);
  });
  it("disabling demos signs out only demo sessions", () => {
    localStorage.setItem("zen_customer_session", JSON.stringify({ access: `${DEMO_TOKEN}:demo@zenqrmenu.com` }));
    localStorage.setItem("zen_access_token", DEMO_OWNER_TOKEN);
    clearDisabledDemoSessions(DEMO_OFF);
    expect(localStorage.getItem("zen_customer_session")).toBeNull();
    expect(localStorage.getItem("zen_access_token")).toBeNull();
    localStorage.setItem("zen_customer_session", JSON.stringify({ access: "real-jwt" }));
    localStorage.setItem("zen_access_token", "real-owner-jwt");
    clearDisabledDemoSessions(DEMO_OFF);
    expect(localStorage.getItem("zen_customer_session")).not.toBeNull();
    expect(localStorage.getItem("zen_access_token")).toBe("real-owner-jwt");
  });
  it("each switch disables its own demo", () => {
    applyRuntimeConfig({ ...ON, demo_diner_enabled: false });
    expect(isDemoEmail("demo@zenqrmenu.com")).toBe(false);
    expect(isDemoRestaurant(99001)).toBe(true);
    applyRuntimeConfig({ ...ON, demo_discovery_enabled: false, demo_restaurant_enabled: false });
    expect(isDemoRestaurant(99001)).toBe(false);
    localStorage.setItem("zen_access_token", DEMO_OWNER_TOKEN);
    expect(isDemoOwnerSession()).toBe(false);
  });
});
