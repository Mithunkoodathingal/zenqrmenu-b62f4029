import { getBranchScope } from "@live/lib/branchScope";
// ============================================================================
import { formatServerError } from "@live/lib/api/serverError";
// CENTRAL API CLIENT — Django REST Framework + SimpleJWT (OrbitDine backend)
// ----------------------------------------------------------------------------
// Single axios instance. Every request URL is built from VITE_API_BASE_URL.
// Handles: Bearer token attachment, JSON + multipart + blob, and a single
// (non-looping) access-token refresh on 401.
// ============================================================================
import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import {
  getToken,
  setToken,
  getRefreshToken,
  clearToken,
  clearStoredUser,
} from "@live/lib/auth";

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || "https://api.orbitdine.com";

/** Resolve a media path returned by the backend into an absolute URL. */
export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith("data:") || url.startsWith("blob:")) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean; skipAuth?: boolean };

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const c = config as RetriableConfig;
  if (!c.skipAuth) {
    const token = getToken();
    if (token) c.headers.set?.("Authorization", `Bearer ${token}`);
    const branch = getBranchScope();
    if (branch && (c.method ?? "get").toLowerCase() === "get" && c.params?.branch === undefined && !/[?&]branch=/.test(c.url ?? ""))
      c.params = { ...(c.params ?? {}), branch };
  }
  // Never set Content-Type manually for FormData — the browser adds the boundary.
  if (c.data instanceof FormData) {
    c.headers.delete?.("Content-Type");
  } else if (c.data !== undefined && !c.headers.get?.("Content-Type")) {
    c.headers.set?.("Content-Type", "application/json");
  }
  return c;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefreshToken();
  if (!refresh) return null;
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_BASE_URL}/api/auth/refresh/`, { refresh })
      .then((r) => {
        const access = r.data?.access as string | undefined;
        if (access) {
          setToken(access);
          return access;
        }
        return null;
      })
      .catch((err: AxiosError) => {
        const status = err.response?.status;
        // Only a definitive auth rejection ends the session; network/5xx errors keep it.
        if (status === 401 || status === 403) return null;
        return undefined as unknown as string | null;
      })
      .finally(() => {
        // Allow a new refresh attempt for future 401s.
        setTimeout(() => (refreshPromise = null), 0);
      });
  }
  return refreshPromise;
}

function forceLogout() {
  clearToken();
  clearStoredUser();
  if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
    window.location.assign("/login");
  }
}

apiClient.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const cfg = error.config as RetriableConfig | undefined;
    if (error.response?.status === 401 && cfg && !cfg._retried && !cfg.skipAuth) {
      cfg._retried = true;
      const access = await refreshAccessToken();
      if (access) {
        cfg.headers.set?.("Authorization", `Bearer ${access}`);
        return apiClient.request(cfg);
      }
      // undefined = transient refresh failure: keep the session, surface the error.
      if (access === null) forceLogout();
    }
    // Surface Django's real validation message instead of "status code 400".
    if (error.response) {
      const msg = formatServerError(error.response.data, error.message);
      error.message = `${msg} (HTTP ${error.response.status})`;
    }
    return Promise.reject(error);
  }
);

// ─── Thin typed helpers ─────────────────────────────────────────────────────

export interface ReqOptions extends AxiosRequestConfig {
  /** Skip the Authorization header (public endpoints). */
  skipAuth?: boolean;
}

export const http = {
  get: async <T = unknown>(url: string, opts?: ReqOptions): Promise<T> =>
    (await apiClient.get<T>(url, opts)).data,
  post: async <T = unknown>(url: string, body?: unknown, opts?: ReqOptions): Promise<T> =>
    (await apiClient.post<T>(url, body, opts)).data,
  put: async <T = unknown>(url: string, body?: unknown, opts?: ReqOptions): Promise<T> =>
    (await apiClient.put<T>(url, body, opts)).data,
  patch: async <T = unknown>(url: string, body?: unknown, opts?: ReqOptions): Promise<T> =>
    (await apiClient.patch<T>(url, body, opts)).data,
  delete: async <T = unknown>(url: string, opts?: ReqOptions): Promise<T> =>
    (await apiClient.delete<T>(url, opts)).data,
  /** GET a binary payload (PDF receipts). */
  blob: async (url: string, opts?: ReqOptions): Promise<Blob> =>
    (await apiClient.get(url, { ...opts, responseType: "blob" })).data as Blob,
};

/** Build FormData, skipping undefined/null and unwrapping File values. */
export function toFormData(data: Record<string, unknown>): FormData {
  const fd = new FormData();
  Object.entries(data).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (v instanceof File || v instanceof Blob) fd.append(k, v);
    else if (typeof v === "boolean") fd.append(k, v ? "true" : "false");
    else fd.append(k, String(v));
  });
  return fd;
}

/** Trigger a browser download for a fetched blob. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ─── Error normalization ────────────────────────────────────────────────────

export interface NormalizedApiError {
  status: number;
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
  retryable: boolean;
}

export function normalizeError(e: unknown): NormalizedApiError {
  if (axios.isAxiosError(e)) {
    const status = e.response?.status ?? 0;
    const data = e.response?.data as any;
    const fieldErrors =
      data && typeof data === "object" && !Array.isArray(data)
        ? Object.fromEntries(
            Object.entries(data)
              .filter(([, v]) => Array.isArray(v))
              .map(([k, v]) => [k, (v as unknown[]).map(String)])
          )
        : undefined;
    const backendMsg =
      (typeof data === "object" && (data?.error || data?.detail || data?.message)) || undefined;
    return {
      status,
      code: `HTTP_${status || "NETWORK"}`,
      message: friendly(status, backendMsg),
      fieldErrors: fieldErrors && Object.keys(fieldErrors).length ? fieldErrors : undefined,
      retryable: status === 0 || status === 429 || status >= 500,
    };
  }
  return {
    status: 0,
    code: "UNKNOWN",
    message: e instanceof Error ? e.message : "Something went wrong.",
    retryable: false,
  };
}

function friendly(status: number, backendMsg?: string): string {
  switch (status) {
    case 0:
      return "You appear to be offline. Please check your connection.";
    case 400:
      return backendMsg || "Please check the details you entered.";
    case 401:
      return "Please sign in to continue.";
    case 403:
      return backendMsg || "You don't have permission to do that.";
    case 404:
      return "We couldn't find what you were looking for.";
    case 409:
      return backendMsg || "That action conflicts with the current state.";
    case 422:
      return backendMsg || "Some values are invalid.";
    case 429:
      return "Too many requests — please slow down and try again shortly.";
    default:
      if (status >= 500) return "Our server hiccupped. Please try again shortly.";
      return backendMsg || "Something went wrong.";
  }
}
