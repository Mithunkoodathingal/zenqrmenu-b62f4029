// Order-completion OTP — wired to the Django backend `/payments/orders/{id}/` routes.
// Required for pickup & delivery completion; dine-in does not need OTP.
import { paymentsApiRaw } from "@live/api/payments";

export const otpApi = {
  // `channel` is accepted for UI copy only — the backend chooses the delivery channel.
  generate: (payload: { order_id: string | number; channel?: string }) =>
    paymentsApiRaw.generateOtp(payload.order_id),

  verify: (payload: { order_id: string | number; code: string }) =>
    paymentsApiRaw.verifyOtp(payload.order_id, payload.code),
  /** The backend regenerates on the same endpoint. */
  resend: (payload: { order_id: string | number }) => paymentsApiRaw.generateOtp(payload.order_id),
  complete: (payload: { order_id: string | number }) =>
    paymentsApiRaw.completeOrder(payload.order_id),
};
