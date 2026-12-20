// Refunds service — wired to the Django backend `/payments/orders/{id}/refund/`.
// Refunds are created against an ORDER; the backend validates the refundable
// amount, so nothing is computed here.
import { paymentsApiRaw } from "@live/api/payments";
import type { PaymentRefund } from "@live/api/types";

const MAX_DERIVED = 25;

export interface RefundRow extends PaymentRefund {
  payment_id?: number | string;
}

export const refundsApi = {
  create: async (payload: { payment_id: string | number; amount?: number; reason?: string }) => {
    // Resolve the order behind the payment — the refund endpoint is order-scoped.
    const detail = await paymentsApiRaw.paymentDetail(payload.payment_id);
    const orderId = detail?.payment?.order;
    if (!orderId) throw new Error("This payment is not linked to an order.");
    return paymentsApiRaw.createRefund(orderId, {
      ...(payload.amount != null ? { amount: payload.amount } : {}),
      ...(payload.reason ? { reason: payload.reason } : {}),
    });
  },

  /** Derived from payment history — the backend has no global refund list. */
  list: async (params?: Record<string, unknown>): Promise<RefundRow[]> => {
    const history = await paymentsApiRaw.history({ ...(params ?? {}) } as never);
    const payments = (history?.payments ?? []).slice(0, MAX_DERIVED);
    const nested = await Promise.all(
      payments.map(async (p) => {
        try {
          const detail = await paymentsApiRaw.paymentDetail(p.id);
          return (detail?.refunds ?? []).map((r) => ({ ...r, payment_id: p.id }));
        } catch {
          return [];
        }
      })
    );
    return nested.flat();
  },

  statusForOrder: (orderId: string | number) => paymentsApiRaw.refundStatus(orderId),

  /** Not exposed by the backend — Razorpay refunds cannot be cancelled once created. */
  cancel: (_id: string | number): Promise<never> =>
    Promise.reject(new Error("Refunds cannot be cancelled once submitted to the gateway.")),
};
