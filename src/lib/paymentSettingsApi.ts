import { authFetch } from "./auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.zenqrmenu.com";
const ENDPOINT = `${BASE_URL}/menu/api/payment-settings/`;
const VERIFY_ENDPOINT = `${BASE_URL}/menu/api/payment-settings/verify/`;
const TEST_ENDPOINT = `${BASE_URL}/menu/api/payment-settings/test/`;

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
  accept_online_payment?: boolean;
  accept_cash_delivery?: boolean;
  accept_cash_pickup?: boolean;
  is_active?: boolean;
  environment?: PaymentEnvironment;
  currency?: string;
}

export interface VerifyResponse {
  verified: boolean;
  merchant_name?: string | null;
  merchant_email?: string | null;
  message?: string;
}

function normalize(raw: any): PaymentSettings {
  return {
    razorpay_key_id: raw?.razorpay_key_id ?? "",
    razorpay_key_secret_masked:
      raw?.razorpay_key_secret_masked ?? raw?.razorpay_key_secret ?? "",
    has_secret: Boolean(raw?.has_secret ?? raw?.razorpay_key_secret_set ?? false),
    webhook_secret_masked:
      raw?.webhook_secret_masked ?? raw?.webhook_secret ?? "",
    has_webhook_secret: Boolean(
      raw?.has_webhook_secret ?? raw?.webhook_secret_set ?? false
    ),
    accept_online_payment: Boolean(raw?.accept_online_payment ?? false),
    accept_cash_delivery: Boolean(raw?.accept_cash_delivery ?? false),
    accept_cash_pickup: Boolean(raw?.accept_cash_pickup ?? false),
    is_active: Boolean(raw?.is_active ?? true),
    environment: (raw?.environment as PaymentEnvironment) ?? "live",
    currency: raw?.currency ?? "INR",
    verified: Boolean(raw?.verified ?? false),
    verified_at: raw?.verified_at ?? null,
    merchant_name: raw?.merchant_name ?? null,
    merchant_email: raw?.merchant_email ?? null,
    last_verified_at: raw?.last_verified_at ?? null,
    last_payment_received_at: raw?.last_payment_received_at ?? null,
    created_at: raw?.created_at,
    updated_at: raw?.updated_at,
  };
}

async function parseError(res: Response, fallback: string) {
  let msg = fallback;
  try {
    const body = await res.json();
    msg =
      body?.error ||
      body?.detail ||
      body?.message ||
      (typeof body === "object" ? JSON.stringify(body) : String(body)) ||
      fallback;
  } catch {
    /* ignore */
  }
  return msg;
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
  exists: boolean
): Promise<PaymentSettings> {
  try {
    return await send(exists ? "PUT" : "POST", payload);
  } catch (err) {
    if (err instanceof Error && /method/i.test(err.message)) {
      return send(exists ? "POST" : "PUT", payload);
    }
    throw err;
  }
}

export async function verifyRazorpayCredentials(payload: {
  razorpay_key_id: string;
  razorpay_key_secret?: string;
  environment?: PaymentEnvironment;
}): Promise<VerifyResponse> {
  const res = await authFetch(VERIFY_ENDPOINT, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error(await parseError(res, "Verification failed"));
  return res.json();
}

export async function testRazorpayConnection(): Promise<VerifyResponse> {
  const res = await authFetch(TEST_ENDPOINT, {
    method: "POST",
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error(await parseError(res, "Connection test failed"));
  return res.json();
}
