// Payments service — wired to the Django backend `/payments/` routes.
import { paymentsApiRaw } from "@live/api/payments";
import type { Payment } from "@live/api/types";

export const paymentsApi = {
  /** Razorpay order creation is owned by the backend (amount comes from the order). */
  createRazorpayOrder: (payload: { order_id: number | string }) =>
    paymentsApiRaw.createPayment(payload.order_id),

  verify: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    order_id: number | string;
  }) =>
    paymentsApiRaw.verifyPayment(payload.order_id, {
      razorpay_order_id: payload.razorpay_order_id,
      razorpay_payment_id: payload.razorpay_payment_id,
      razorpay_signature: payload.razorpay_signature,
    }),

  list: async (params?: Record<string, unknown>): Promise<Payment[]> => {
    const res = await paymentsApiRaw.history(params as never);
    return res?.payments ?? [];
  },

  get: (id: string | number) => paymentsApiRaw.paymentDetail(id),

  settings: () => paymentsApiRaw.getSettings(),
  saveSettings: (payload: Record<string, unknown>) => paymentsApiRaw.saveSettings(payload),
  verifySettings: () => paymentsApiRaw.verifySettings(),

  generateOtp: (orderId: number | string) => paymentsApiRaw.generateOtp(orderId),
  verifyOtp: (orderId: number | string, otp: string) => paymentsApiRaw.verifyOtp(orderId, otp),
  complete: (orderId: number | string) => paymentsApiRaw.completeOrder(orderId),
};
