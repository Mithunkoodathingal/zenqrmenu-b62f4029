import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  generate: "/menu/api/otp/generate/",
  verify:   "/menu/api/otp/verify/",
  resend:   "/menu/api/otp/resend/",
};

export const otpApi = {
  generate: (payload: { order_id: string | number; channel?: "sms" | "email" | "whatsapp" }) =>
    apiClient.post<{ expires_at: string }>(P.generate, payload),
  verify: (payload: { order_id: string | number; code: string }) =>
    apiClient.post<{ verified: boolean }>(P.verify, payload),
  resend: (payload: { order_id: string | number }) =>
    apiClient.post<{ expires_at: string }>(P.resend, payload),
};
