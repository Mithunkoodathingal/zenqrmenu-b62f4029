import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchPaymentSettings,
  savePaymentSettings,
  verifyRazorpayCredentials,
  type PaymentSettings,
  type PaymentSettingsPayload,
  type VerifyResponse,
} from "@live/lib/paymentSettingsApi";

export function usePaymentSettings() {
  return useQuery<PaymentSettings | null, Error>({
    queryKey: ["paymentSettings"],
    queryFn: fetchPaymentSettings,
    retry: (count, error) => error.message !== "LOGIN_REQUIRED" && count < 2,
  });
}

export function useSavePaymentSettings() {
  const qc = useQueryClient();
  return useMutation<
    PaymentSettings,
    Error,
    { payload: PaymentSettingsPayload; exists: boolean }
  >({
    mutationFn: ({ payload, exists }) => savePaymentSettings(payload, exists),
    onSuccess: (data) => {
      qc.setQueryData(["paymentSettings"], data);
    },
  });
}

export function useVerifyRazorpay() {
  const qc = useQueryClient();
  return useMutation<
    VerifyResponse,
    Error,
    void
  >({
    mutationFn: () => verifyRazorpayCredentials(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["paymentSettings"] });
    },
  });
}

