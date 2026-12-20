import { apiClient } from "@live/lib/apiClient";
import type { ScheduledReport, ScheduledReportPayload } from "@live/lib/contracts/analyticsContracts";

// TODO(backend-contract): finalize scheduled reports endpoints.
const P = {
  list:   "/menu/api/reports/scheduled/",
  detail: (id: string | number) => `/menu/api/reports/scheduled/${id}/`,
};

export const scheduledReportsApi = {
  list:   () => apiClient.get<ScheduledReport[]>(P.list),
  create: (payload: ScheduledReportPayload) => apiClient.post<ScheduledReport>(P.list, payload),
  update: (id: string | number, payload: Partial<ScheduledReportPayload>) =>
    apiClient.patch<ScheduledReport>(P.detail(id), payload),
  remove: (id: string | number) => apiClient.delete(P.detail(id)),
};
