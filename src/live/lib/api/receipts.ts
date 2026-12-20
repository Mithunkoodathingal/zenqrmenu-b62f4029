// Receipts service — wired to the Django backend `/payments/` receipt routes.
// The backend exposes receipts per ORDER, so ids passed here are order ids.
import { paymentsApiRaw } from "@live/api/payments";
import { downloadBlob } from "@live/api/client";
import type { Receipt } from "@live/api/types";

const MAX_DERIVED = 25;

export const receiptsApi = {
  /**
   * The backend has no receipt-list endpoint; receipts are derived from the
   * authoritative payment history (paid payments carry a receipt).
   */
  list: async (params?: Record<string, unknown>): Promise<Receipt[]> => {
    const history = await paymentsApiRaw.history({ status: "paid", ...(params ?? {}) } as never);
    const payments = (history?.payments ?? []).slice(0, MAX_DERIVED);
    const results = await Promise.all(
      payments.map(async (p) => {
        try {
          const detail = await paymentsApiRaw.paymentDetail(p.id);
          if (!detail?.receipt) return null;
          const order = detail.payment?.order ?? detail.receipt.order;
          return { ...detail.receipt, order, order_id: order } as Receipt;
        } catch {
          return null;
        }
      })
    );
    return results.filter(Boolean) as Receipt[];
  },

  get: (orderId: string | number) => paymentsApiRaw.receipt(orderId),

  downloadPdf: (orderId: string | number) => paymentsApiRaw.receiptPdf(orderId),

  /** Fetch + trigger a browser download of the PDF receipt. */
  savePdf: async (orderId: string | number) => {
    const blob = await paymentsApiRaw.receiptPdf(orderId);
    downloadBlob(blob, `receipt-${orderId}.pdf`);
  },

  email: (orderId: string | number, to?: string) =>
    paymentsApiRaw.emailReceipt(orderId, to ? { email: to } : undefined),

  whatsapp: (orderId: string | number, phone?: string) =>
    paymentsApiRaw.whatsappReceipt(orderId, phone ? { phone } : undefined),

  /** Not exposed by the backend — surfaced honestly instead of faking success. */
  markPrinted: (_orderId: string | number): Promise<never> =>
    Promise.reject(new Error("Marking receipts as printed is not supported by the backend yet.")),
};
