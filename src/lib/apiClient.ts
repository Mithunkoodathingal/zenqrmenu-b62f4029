// Centralized API client — thin fetch wrapper on top of authFetch.
// All new payment / delivery / receipt / refund / OTP / partner / analytics
// modules should use this so URL & auth handling stays in one place and can be
// swapped later (e.g. axios) without touching feature code.
import { authFetch } from "./auth";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://api.zenqrmenu.com";

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function parseBody(res: Response) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function buildUrl(path: string, query?: Record<string, unknown>) {
  const url = path.startsWith("http") ? path : `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  if (!query) return url;
  const qs = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    qs.append(k, String(v));
  });
  const s = qs.toString();
  return s ? `${url}${url.includes("?") ? "&" : "?"}${s}` : url;
}

export interface RequestOptions {
  query?: Record<string, unknown>;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Set false to skip JWT (public endpoints). */
  auth?: boolean;
  /** Send as multipart/form-data. `body` must be a FormData instance. */
  form?: boolean;
}

async function request<T>(
  method: string,
  path: string,
  opts: RequestOptions = {}
): Promise<T> {
  const { query, body, headers = {}, signal, auth = true, form = false } = opts;
  const url = buildUrl(path, query);

  const init: RequestInit = { method, signal, credentials: "include" };
  const h: Record<string, string> = { Accept: "application/json", ...headers };

  if (body !== undefined) {
    if (form && body instanceof FormData) {
      init.body = body;
    } else {
      h["Content-Type"] = h["Content-Type"] || "application/json";
      init.body = typeof body === "string" ? body : JSON.stringify(body);
    }
  }
  init.headers = h;

  const doFetch = auth ? authFetch : fetch;
  const res = await doFetch(url, init);

  if (res.status === 401) throw new ApiError("LOGIN_REQUIRED", 401, null);
  const data = await parseBody(res);
  if (!res.ok) {
    const msg =
      (data && typeof data === "object" && (data as any).detail) ||
      (data && typeof data === "object" && (data as any).error) ||
      (data && typeof data === "object" && (data as any).message) ||
      `Request failed with ${res.status}`;
    throw new ApiError(String(msg), res.status, data);
  }
  return data as T;
}

export const apiClient = {
  get: <T = unknown>(path: string, opts?: RequestOptions) => request<T>("GET", path, opts),
  post: <T = unknown>(path: string, body?: unknown, opts?: RequestOptions) =>
    request<T>("POST", path, { ...opts, body }),
  put: <T = unknown>(path: string, body?: unknown, opts?: RequestOptions) =>
    request<T>("PUT", path, { ...opts, body }),
  patch: <T = unknown>(path: string, body?: unknown, opts?: RequestOptions) =>
    request<T>("PATCH", path, { ...opts, body }),
  delete: <T = unknown>(path: string, opts?: RequestOptions) =>
    request<T>("DELETE", path, opts),
};
