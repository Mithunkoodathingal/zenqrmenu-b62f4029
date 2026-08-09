import { http } from "./client";
import type { AuditLogEntry, Payment, PaymentRefund, Receipt } from "./types";

export interface PaymentSettingsResponse {
  [key: string]: unknown;
}

export const paymentsApiRaw = {
  // ─── Settings ───
  getSettings: () => http.get<PaymentSettingsResponse>("/payments/api/payment-settings/"),
  saveSettings: (payload: Record<string, unknown>) =>
    http.post<PaymentSettingsResponse>("/payments/api/payment-settings/", payload),
  updateSettings: (payload: Record<string, unknown>) =>
    http.put<PaymentSettingsResponse>("/payments/api/payment-settings/", payload),
  verifySettings: () =>
    http.post<{ verified?: boolean; message?: string }>("/payments/api/payment-settings/verify/"),

  // ─── Order payment flow ───
  createPayment: (orderId: number | string) =>
    http.post<{
      transaction_id: string;
      razorpay_order_id: string;
      amount: number;
      currency: string;
      key: string;
    }>(`/payments/orders/${orderId}/create-payment/`),

  verifyPayment: (
    orderId: number | string,
    payload: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }
  ) => http.post<{ success?: boolean; message?: string }>(`/payments/orders/${orderId}/verify-payment/`, payload),

  // ─── Completion / OTP ───
  generateOtp: (orderId: number | string) =>
    http.post<{ message?: string; expires_at?: string }>(`/payments/orders/${orderId}/generate-otp/`),
  verifyOtp: (orderId: number | string, otp: string) =>
    http.post<{ verified?: boolean; message?: string }>(`/payments/orders/${orderId}/verify-otp/`, { otp }),
  completeOrder: (orderId: number | string) =>
    http.post<{ success?: boolean; message?: string }>(`/payments/orders/${orderId}/complete/`),

  // ─── Receipts ───
  receipt: (orderId: number | string) => http.get<Receipt>(`/payments/receipt/${orderId}/`),
  receiptPdf: (orderId: number | string) => http.blob(`/payments/orders/${orderId}/receipt/pdf/`),
  emailReceipt: (orderId: number | string, payload?: Record<string, unknown>) =>
    http.post(`/payments/orders/${orderId}/receipt/email/`, payload ?? {}),
  whatsappReceipt: (orderId: number | string, payload?: Record<string, unknown>) =>
    http.post(`/payments/orders/${orderId}/receipt/whatsapp/`, payload ?? {}),

  // ─── History ───
  history: (params?: {
    status?: string;
    gateway?: string;
    method?: string;
    customer?: string;
    start_date?: string;
    end_date?: string;
  }) =>
    http.get<{ success: boolean; count: number; payments: Payment[] }>("/payments/payments/history/", {
      params,
    }),

  paymentDetail: (paymentId: number | string) =>
    http.get<{
      payment: Payment;
      refunds: PaymentRefund[];
      receipt: Receipt | null;
      audit_logs: AuditLogEntry[];
    }>(`/payments/payments/${paymentId}/`),

  // ─── Refunds ───
  createRefund: (orderId: number | string, payload?: { amount?: number; reason?: string }) =>
    http.post<PaymentRefund>(`/payments/orders/${orderId}/refund/`, payload ?? {}),
  refundStatus: (orderId: number | string) =>
    http.get<{ refunds?: PaymentRefund[] } & Record<string, unknown>>(
      `/payments/orders/${orderId}/refund-status/`
    ),
};

export const auditApiRaw = {
  /** May return 403 even for authenticated users — callers must handle it. */
  logs: (params?: Record<string, unknown>) =>
    http.get<AuditLogEntry[] | { logs: AuditLogEntry[] }>("/audit/logs/", { params }),
};
