// Centralized axios client with automatic JWT attach + refresh-on-401.
//
// Usage:
//   import { apiClient } from "@/lib/apiClient";
//   const { data } = await apiClient.post("/subscription/api/create/", { plan_id: 2 });
//
// - Attaches Authorization: Bearer <access> on every request (from src/lib/auth)
// - On 401, calls /api/auth/refresh/, retries the original request once
// - On refresh failure, clears tokens, redirects to /login, and rejects with the original error

import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from "axios";
import {
  getToken,
  getRefreshToken,
  setToken,
  setRefreshToken,
  clearToken,
  clearStoredUser,
} from "./auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.zenqrmenu.com";

export const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

// ─── Request interceptor: attach JWT + CSRF ───
function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const value = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`))
    ?.split("=")[1];
  return value ? decodeURIComponent(value) : null;
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  const method = (config.method || "get").toUpperCase();
  if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
    const csrf = getCookie("csrftoken");
    if (csrf) config.headers.set("X-CSRFToken", csrf);
  }
  return config;
});

// ─── Response interceptor: refresh-on-401 (deduped) ───
type RetriableConfig = AxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string | null> | null = null;

async function performRefresh(): Promise<string | null> {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  try {
    // Use a bare axios call to avoid recursing through interceptors
    const res = await axios.post(
      `${BASE_URL}/api/auth/refresh/`,
      { refresh },
      { headers: { "Content-Type": "application/json" } }
    );
    const newAccess: string | undefined = res.data?.access;
    const newRefresh: string | undefined = res.data?.refresh;
    if (!newAccess) return null;
    setToken(newAccess);
    if (newRefresh) setRefreshToken(newRefresh);
    return newAccess;
  } catch {
    return null;
  }
}

function handleAuthFailure() {
  clearToken();
  clearStoredUser();
  if (typeof window !== "undefined") {
    const path = window.location.pathname + window.location.search;
    // Avoid redirect loops if the user is already on /login or public auth pages
    const publicPaths = ["/login", "/register", "/forgot-password", "/reset-password", "/verify-email"];
    if (!publicPaths.some((p) => window.location.pathname.startsWith(p))) {
      window.location.replace(`/login?from=${encodeURIComponent(path)}`);
    }
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    // Only handle 401 once per request, and never retry the refresh call itself
    const isRefreshCall = typeof original?.url === "string" && original.url.includes("/api/auth/refresh/");
    if (status !== 401 || !original || original._retry || isRefreshCall) {
      return Promise.reject(error);
    }

    original._retry = true;

    // Dedupe concurrent refreshes
    if (!refreshPromise) {
      refreshPromise = performRefresh().finally(() => {
        // Clear after a microtask so concurrent waiters see the resolved value
        setTimeout(() => {
          refreshPromise = null;
        }, 0);
      });
    }

    const newAccess = await refreshPromise;
    if (!newAccess) {
      handleAuthFailure();
      return Promise.reject(error);
    }

    // Replay the original request with the new token
    original.headers = original.headers ?? {};
    (original.headers as Record<string, string>).Authorization = `Bearer ${newAccess}`;
    return apiClient(original);
  }
);
