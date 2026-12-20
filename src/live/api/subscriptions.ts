import { http } from "./client";
import type { Subscription, SubscriptionPlan } from "./types";

export const subscriptionsApi = {
  plans: () => http.get<{ plans: SubscriptionPlan[] } | SubscriptionPlan[]>("/subscription/api/plans/"),
  create: (plan_id: number | string) =>
    http.post<{
      razorpay_order_id?: string;
      order_id?: string;
      amount?: number;
      currency?: string;
      key?: string;
      free?: boolean;
    }>("/subscription/api/create/", { plan_id }),
  verify: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => http.post<{ success?: boolean; message?: string }>("/subscription/api/verify/", payload),
  current: () => http.get<Subscription>("/subscription/api/subscription/"),
};
