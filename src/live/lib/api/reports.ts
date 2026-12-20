import { apiClient, API_BASE_URL } from "@live/lib/apiClient";
import { authFetch } from "@live/lib/auth";

// TODO(backend-contract)
const P = {
  export: "/menu/api/reports/export/",
};

export const reportsApi = {
  /** Trigger a server-side export. `format` = csv | xlsx | pdf. */
  export: (payload: { format: "csv" | "xlsx" | "pdf"; type: string; from?: string; to?: string }) =>
    apiClient.post<{ url: string }>(P.export, payload),

  /** Direct-download variant when the backend streams the file. */
  async download(payload: { format: "csv" | "xlsx" | "pdf"; type: string; from?: string; to?: string }) {
    const res = await authFetch(`${API_BASE_URL}${P.export}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Export failed");
    return res.blob();
  },
};
