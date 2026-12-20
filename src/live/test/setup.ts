import "@testing-library/jest-dom";

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// Demo suites run with every Django Admin demo switch on, as the initial migration ships.
import { applyDemoFlags } from "@live/lib/demo/demoData";
import { allowOwnerDemo } from "@live/lib/demo/owner/db";
applyDemoFlags({ demo_mode_enabled: true, demo_diner_enabled: true, demo_restaurant_enabled: true, demo_discovery_enabled: true });
allowOwnerDemo(true);
