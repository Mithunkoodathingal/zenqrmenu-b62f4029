import { API_BASE_URL } from "@live/api/client";
import { applyDemoFlags, DEMO_TOKEN } from "@live/lib/demo/demoData";
import { allowOwnerDemo, DEMO_OWNER_TOKEN } from "@live/lib/demo/owner/db";

export interface RuntimeConfig {
  demo_mode_enabled: boolean;
  demo_diner_enabled: boolean;
  demo_restaurant_enabled: boolean;
  demo_discovery_enabled: boolean;
}
const KEYS: (keyof RuntimeConfig)[] = ["demo_mode_enabled", "demo_diner_enabled", "demo_restaurant_enabled", "demo_discovery_enabled"];
export const DEMO_OFF: RuntimeConfig = { demo_mode_enabled: false, demo_diner_enabled: false, demo_restaurant_enabled: false, demo_discovery_enabled: false };
const DEMO_ON: RuntimeConfig = { demo_mode_enabled: true, demo_diner_enabled: true, demo_restaurant_enabled: true, demo_discovery_enabled: true };

/** Accepts only the exact boolean shape; anything else is invalid. */
export function parseRuntimeConfig(body: unknown): RuntimeConfig | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  if (!KEYS.every((k) => typeof b[k] === "boolean")) return null;
  const m = b.demo_mode_enabled as boolean;
  return { demo_mode_enabled: m, demo_diner_enabled: m && (b.demo_diner_enabled as boolean), demo_restaurant_enabled: m && (b.demo_restaurant_enabled as boolean), demo_discovery_enabled: m && (b.demo_discovery_enabled as boolean) };
}

/** Production fails closed. Development may fall back to demo-on (VITE_DEMO_MODE=off disables); never in production builds. */
export function resolveRuntimeConfig(server: RuntimeConfig | null, env: { dev: boolean; override?: string }): RuntimeConfig {
  if (server) return server;
  return env.dev && env.override !== "off" ? DEMO_ON : DEMO_OFF;
}

/** A demo session left over after an admin switched its demo off is signed out; real sessions are never touched. */
export function clearDisabledDemoSessions(cfg: RuntimeConfig, storage: Storage = localStorage) {
  try {
    if (!cfg.demo_diner_enabled) {
      const access = JSON.parse(storage.getItem("zen_customer_session") || "null")?.access as string | undefined;
      if (access && (access === DEMO_TOKEN || access.startsWith(`${DEMO_TOKEN}:`))) storage.removeItem("zen_customer_session");
    }
    if (!cfg.demo_restaurant_enabled && storage.getItem("zen_access_token") === DEMO_OWNER_TOKEN) {
      ["zen_access_token", "zen_refresh_token", "zen_user"].forEach((k) => storage.removeItem(k));
    }
  } catch { /* storage unavailable */ }
}

let current: RuntimeConfig = DEMO_OFF;
export const getRuntimeConfig = () => current;

export function applyRuntimeConfig(cfg: RuntimeConfig) {
  current = cfg;
  applyDemoFlags(cfg);
  allowOwnerDemo(cfg.demo_restaurant_enabled);
  clearDisabledDemoSessions(cfg);
}

/**
 * Portfolio demo switch. Unless VITE_DEMO_MODE is "off", every feature runs on the in-browser
 * demo server and no request reaches the real API. Set VITE_DEMO_MODE=off (plus VITE_API_BASE_URL)
 * to go live: the app then reads the admin runtime config from the real server as before.
 */
export const DEMO_FORCED: boolean = import.meta.env.VITE_DEMO_MODE !== "off";

export async function loadRuntimeConfig(): Promise<RuntimeConfig> {
  if (DEMO_FORCED) { applyRuntimeConfig(DEMO_ON); return DEMO_ON; }
  let server: RuntimeConfig | null = null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(`${API_BASE_URL.replace(/\/$/, "")}/api/public/runtime-config/`, { signal: ctrl.signal, headers: { Accept: "application/json" } });
    clearTimeout(t);
    if (res.ok) server = parseRuntimeConfig(await res.json());
  } catch { /* unreachable — resolved below */ }
  const cfg = resolveRuntimeConfig(server, { dev: import.meta.env.DEV, override: import.meta.env.VITE_DEMO_MODE });
  applyRuntimeConfig(cfg);
  return cfg;
}
