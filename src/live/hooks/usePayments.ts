import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { paymentsApi } from "@live/lib/api/payments";
import { refundsApi } from "@live/lib/api/refunds";
import { receiptsApi } from "@live/lib/api/receipts";
import { auditApi } from "@live/lib/api/audit";
import { reconciliationApi } from "@live/lib/api/reconciliation";
import { otpApi } from "@live/lib/api/otp";

export function usePaymentList(filters?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["payments", filters],
    queryFn: () => paymentsApi.list(filters),
  });
}

export function usePayment(id: string | number | null) {
  return useQuery({
    queryKey: ["payment", id],
    queryFn: () => paymentsApi.get(id!),
    enabled: id != null,
  });
}

export function useRefundList(filters?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["refunds", filters],
    queryFn: () => refundsApi.list(filters),
  });
}

export function useCreateRefund() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: refundsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["refunds"] });
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["payment"] });
    },
  });
}

export function useCancelRefund() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string | number) => refundsApi.cancel(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["refunds"] }),
  });
}

export function useReceiptList(filters?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["receipts", filters],
    queryFn: () => receiptsApi.list(filters),
  });
}

export function usePaymentAudit(paymentId: string | number | null) {
  return useQuery({
    queryKey: ["payment-audit", paymentId],
    queryFn: () => auditApi.paymentTimeline(paymentId!),
    enabled: paymentId != null,
  });
}

export function useReconcile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (paymentId: string | number) => reconciliationApi.reconcile(paymentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payment"] });
      qc.invalidateQueries({ queryKey: ["payments"] });
    },
  });
}

export function useOtp() {
  return {
    generate: useMutation({ mutationFn: otpApi.generate }),
    verify:   useMutation({ mutationFn: otpApi.verify }),
    resend:   useMutation({ mutationFn: otpApi.resend }),
  };
}
