import { formatServerError } from "./api/serverError";
import { authFetch } from "./auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.zenqrmenu.com";
// Django: payments/urls.py → /payments/api/payment-settings/ (+ verify/).
const ENDPOINT = `${BASE_URL}/payments/api/payment-settings/`;
const VERIFY_ENDPOINT = `${BASE_URL}/payments/api/payment-settings/verify/`;

export type PaymentEnvironment = "test" | "live";

export interface PaymentSettings {
  razorpay_key_id: string;
  // Backend never returns the real secret. It returns either an empty string
  // (not yet configured) or a masked placeholder like "••••••••1234".
  razorpay_key_secret_masked: string;
  has_secret: boolean;
  webhook_secret_masked: string;
  has_webhook_secret: boolean;
  accept_online_payment: boolean;
  accept_cash_delivery: boolean;
  accept_cash_pickup: boolean;
  is_active: boolean;
  environment: PaymentEnvironment;
  currency: string;
  verified: boolean;
  verified_at?: string | null;
  merchant_name?: string | null;
  merchant_email?: string | null;
  last_verified_at?: string | null;
  last_payment_received_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface PaymentSettingsPayload {
  razorpay_key_id?: string;
  // Only send when the user actually entered a new value. Omit to keep existing.
  razorpay_key_secret?: string;
  webhook_secret?: string;
  /** Backend field name is `accept_online`. */
  accept_online?: boolean;
  accept_cash_delivery?: boolean;
  accept_cash_pickup?: boolean;
  is_active?: boolean;
  environment?: PaymentEnvironment;
  currency?: string;
}

export interface VerifyResponse {
  success?: boolean;
  verified: boolean;
  merchant_name?: string | null;
  merchant_email?: string | null;
  message?: string;
}

function normalize(raw: any): PaymentSettings {
  return {
    razorpay_key_id: raw?.razorpay_key_id ?? "",
    // Backend returns key_id_masked / has_key_secret / has_webhook_secret; never the secret.
    razorpay_key_secret_masked: raw?.has_key_secret ? "•••••••• (saved)" : "",
    has_secret: Boolean(raw?.has_key_secret ?? false),
    webhook_secret_masked: raw?.has_webhook_secret ? "•••••••• (saved)" : "",
    has_webhook_secret: Boolean(raw?.has_webhook_secret ?? false),
    accept_online_payment: Boolean(raw?.accept_online ?? false),
    accept_cash_delivery: Boolean(raw?.accept_cash_delivery ?? false),
    accept_cash_pickup: Boolean(raw?.accept_cash_pickup ?? false),
    is_active: Boolean(raw?.is_active ?? true),
    environment: (raw?.environment as PaymentEnvironment) ?? "live",
    currency: raw?.currency ?? "INR",
    verified: Boolean(raw?.verified ?? false),
    verified_at: raw?.verified_at ?? null,
    merchant_name: raw?.merchant_name ?? null,
    merchant_email: raw?.merchant_email ?? null,
    last_verified_at: raw?.verified_at ?? null,
    last_payment_received_at: raw?.last_payment_received_at ?? null,
    created_at: raw?.created_at,
    updated_at: raw?.updated_at,
  };
}

async function parseError(res: Response, fallback: string) {
  try {
    const body = await res.json();
    return `${formatServerError(body, fallback)} (HTTP ${res.status})`;
  } catch {
    return `${fallback} (HTTP ${res.status})`;
  }
}

export async function fetchPaymentSettings(): Promise<PaymentSettings | null> {
  const res = await authFetch(ENDPOINT, {
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(await parseError(res, "Failed to load payment settings"));
  return normalize(await res.json());
}

async function send(method: "POST" | "PUT", payload: PaymentSettingsPayload) {
  const res = await authFetch(ENDPOINT, {
    method,
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error(await parseError(res, "Failed to save payment settings"));
  return normalize(await res.json());
}

export async function savePaymentSettings(
  payload: PaymentSettingsPayload,
  _exists?: boolean
): Promise<PaymentSettings> {
  return send("POST", payload);
}

/** Verifies the credentials already SAVED on the server (backend reads them itself). */
export async function verifyRazorpayCredentials(): Promise<VerifyResponse> {
  const res = await authFetch(VERIFY_ENDPOINT, {
    method: "POST",
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  const body = await res.json().catch(() => ({}));
  if (res.status === 400 && body && "verified" in body) {
    return { verified: false, success: false, message: body.message || "Razorpay rejected the saved credentials." };
  }
  if (!res.ok) throw new Error(`${formatServerError(body, "Verification failed")} (HTTP ${res.status})`);
  return body as VerifyResponse;
}
