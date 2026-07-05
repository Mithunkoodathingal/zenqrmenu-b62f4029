import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  list:     "/menu/api/receipts/",
  detail:   (id: string | number) => `/menu/api/receipts/${id}/`,
  preview:  (id: string | number) => `/menu/api/receipts/${id}/preview/`,
  pdf:      (id: string | number) => `/menu/api/receipts/${id}/pdf/`,
  email:    (id: string | number) => `/menu/api/receipts/${id}/email/`,
  whatsapp: (id: string | number) => `/menu/api/receipts/${id}/whatsapp/`,
  markPrinted: (id: string | number) => `/menu/api/receipts/${id}/mark-printed/`,
};

export const receiptsApi = {
  list: (params?: Record<string, unknown>) => apiClient.get(P.list, { query: params }),
  get: (id: string | number) => apiClient.get(P.detail(id)),
  previewHtml: (id: string | number) => apiClient.get<string>(P.preview(id), { headers: { Accept: "text/html" } }),
  downloadPdf: (id: string | number) => apiClient.get<Blob>(P.pdf(id)),
  email: (id: string | number, to?: string) => apiClient.post(P.email(id), to ? { to } : undefined),
  whatsapp: (id: string | number, phone?: string) => apiClient.post(P.whatsapp(id), phone ? { phone } : undefined),
  markPrinted: (id: string | number) => apiClient.post(P.markPrinted(id)),
};
