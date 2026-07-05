// ============================================================================
// FEATURE FLAGS — single source of truth for capability gating.
// ----------------------------------------------------------------------------
// Flags are resolved (in order): runtime override (localStorage `zenqr_flags`)
// → Vite env (`VITE_FF_*`) → default. Feature code must NEVER inline literal
// booleans for these capabilities.
//
//   if (!isFeatureEnabled("PAYMENTS_ENABLED")) return null;
// ============================================================================

export type FeatureFlagKey =
  | "DELIVERY_ENABLED"
  | "PICKUP_ENABLED"
  | "DINEIN_ENABLED"
  | "PAYMENTS_ENABLED"
  | "COD_ENABLED"
  | "PREMIUM_FEATURES"
  | "LIVE_TRACKING_ENABLED"
  | "OTP_ENABLED"
  | "REVIEWS_ENABLED"
  | "COUPONS_ENABLED"
  | "MULTI_BRANCH_ENABLED"
  | "KDS_ENABLED"
  | "DEV_TOOLS";

const DEFAULTS: Record<FeatureFlagKey, boolean> = {
  DELIVERY_ENABLED: true,
  PICKUP_ENABLED: true,
  DINEIN_ENABLED: true,
  PAYMENTS_ENABLED: true,
  COD_ENABLED: true,
  PREMIUM_FEATURES: true,
  LIVE_TRACKING_ENABLED: true,
  OTP_ENABLED: true,
  REVIEWS_ENABLED: true,
  COUPONS_ENABLED: true,
  MULTI_BRANCH_ENABLED: false,
  KDS_ENABLED: true,
  DEV_TOOLS: import.meta.env.DEV,
};

const LS_KEY = "zenqr_flags";

function readOverrides(): Partial<Record<FeatureFlagKey, boolean>> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function readEnv(key: FeatureFlagKey): boolean | undefined {
  const envKey = `VITE_FF_${key}`;
  const v = (import.meta.env as Record<string, string | undefined>)[envKey];
  if (v === undefined) return undefined;
  return v === "true" || v === "1";
}

export function isFeatureEnabled(key: FeatureFlagKey): boolean {
  const override = readOverrides()[key];
  if (typeof override === "boolean") return override;
  const env = readEnv(key);
  if (typeof env === "boolean") return env;
  return DEFAULTS[key];
}

export function setFeatureOverride(key: FeatureFlagKey, value: boolean | null) {
  if (typeof window === "undefined") return;
  const current = readOverrides();
  if (value === null) delete current[key];
  else current[key] = value;
  window.localStorage.setItem(LS_KEY, JSON.stringify(current));
}

export function getAllFeatureFlags(): Record<FeatureFlagKey, boolean> {
  const out = {} as Record<FeatureFlagKey, boolean>;
  (Object.keys(DEFAULTS) as FeatureFlagKey[]).forEach((k) => {
    out[k] = isFeatureEnabled(k);
  });
  return out;
}
