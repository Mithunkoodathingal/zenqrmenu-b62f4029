import { describe, expect, it } from "vitest";
import { DEMO_FORCED, loadRuntimeConfig } from "@live/lib/runtimeConfig";

describe("portfolio demo switch", () => {
  it("runs every feature on the in-browser demo server unless VITE_DEMO_MODE is off", async () => {
    expect(import.meta.env.VITE_DEMO_MODE).not.toBe("off");
    expect(DEMO_FORCED).toBe(true);
    const cfg = await loadRuntimeConfig();
    expect(cfg).toEqual({ demo_mode_enabled: true, demo_diner_enabled: true, demo_restaurant_enabled: true, demo_discovery_enabled: true });
  });
});
