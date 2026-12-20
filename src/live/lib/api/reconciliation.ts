// Reconciliation — the Django backend has no reconcile endpoint. Instead of
// inventing one, we compare the authoritative payment detail against the order
// it belongs to and report the differences read-only.
import { paymentsApiRaw } from "@live/api/payments";
import { ordersApi } from "@live/api/orders";

export interface ReconcileResult {
  gateway_status: string;
  local_status: string;
  differences: Record<string, unknown>;
  payment_fixes: string[];
  order_fixes: string[];
}

export const reconciliationApi = {
  reconcile: async (paymentId: string | number): Promise<ReconcileResult> => {
    const detail = await paymentsApiRaw.paymentDetail(paymentId);
    const payment: any = detail?.payment ?? {};
    const orderId = payment.order;
    const order: any = orderId ? await ordersApi.get(orderId) : null;

    const differences: Record<string, unknown> = {};
    if (order && payment.amount != null && order.total_amount != null) {
      if (Number(payment.amount) !== Number(order.total_amount)) {
        differences.amount = { payment: payment.amount, order: order.total_amount };
      }
    }
    if (order && payment.status && order.payment_status && payment.status !== order.payment_status) {
      differences.status = { payment: payment.status, order: order.payment_status };
    }

    return {
      gateway_status: payment.status ?? "unknown",
      local_status: order?.payment_status ?? "unknown",
      differences,
      payment_fixes: [],
      order_fixes: [],
    };
  },
};
