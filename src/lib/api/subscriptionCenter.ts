import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract) — extends the existing subscription endpoints for
// the enterprise "Subscription Center".
const P = {
  currentPlan:   "/subscription/api/current/",
  usage:         "/subscription/api/usage/",
  invoices:      "/subscription/api/invoices/",
  upgrade:       "/subscription/api/upgrade/",
  cancel:        "/subscription/api/cancel/",
};

export interface CurrentPlan {
  plan: string;
  status: "active" | "cancelled" | "past_due" | "trialing";
  started_at: string;
  renews_at?: string | null;
  days_remaining?: number;
}

export interface PlanUsage {
  /** A null (or 0) limit means the plan has no cap. */
  qr_codes: { used: number; limit: number | null };
  tables:   { used: number; limit: number | null };
  storage:  { used_mb: number; limit_mb: number | null };
  menu_items: { used: number; limit: number | null };
}

export interface Invoice {
  id: number | string;
  number: string;
  amount: number;
  currency: string;
  status: "paid" | "pending" | "failed";
  issued_at: string;
  pdf_url?: string;
}

export const subscriptionCenterApi = {
  currentPlan: () => apiClient.get<CurrentPlan>(P.currentPlan),
  usage:       () => apiClient.get<PlanUsage>(P.usage),
  invoices:    () => apiClient.get<Invoice[]>(P.invoices),
  upgrade:     (plan: string) => apiClient.post(P.upgrade, { plan }),
  cancel:      () => apiClient.post(P.cancel),
};
