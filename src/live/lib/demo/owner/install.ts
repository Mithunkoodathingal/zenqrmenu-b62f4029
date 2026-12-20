/**
 * TEMPORARY: routes API calls to the in-browser demo server while the demo
 * owner is signed in (or a diner is using the demo owner's restaurant).
 * Covers window.fetch (authFetch, apiClient, raw fetch) and the axios client.
 * Real accounts are never touched: their requests go to the server unchanged.
 */
import axios, { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { apiClient as axiosClient } from "@live/api/client";
import { DEMO_ENABLED, DEMO_DINER, DEMO_RESTAURANT, demoGetOrder, isDemoOrder } from "@live/lib/demo/demoData";
import { DEMO_OWNER_RESTAURANT_ID, DEMO_OWNER_USERNAME, DEMO_OWNER_EMAIL, isDemoOwnerSession, isOwnerDemoOrder, loadDB } from "./db";
import { handleOwnerDemo, type DemoResponse } from "./routes";
import { DEMO_FORCED } from "@live/lib/runtimeConfig";

const API = (import.meta.env.VITE_API_BASE_URL || "https://api.orbitdine.com").replace(/\/$/, "");

const fileToDataUrl = (f: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(f); });

async function parseBody(body: unknown): Promise<unknown> {
  if (body === undefined || body === null) return undefined;
  if (typeof body === "string") { try { return JSON.parse(body); } catch { return body; } }
  if (body instanceof FormData) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of body.entries()) out[k] = v instanceof Blob ? await fileToDataUrl(v) : v;
    return out;
  }
  return body;
}

function wants(method: string, path: string, body: unknown, auth: string | null): boolean {
  // An owner demo session must never capture a real customer's public unsubscribe link.
  const unsubscribe = path.match(/^\/api\/marketing\/unsubscribe\/([^/]+)\/$/);
  if (unsubscribe) return loadDB().customers.some(c => c.unsubscribe_token === decodeURIComponent(unsubscribe[1]));
  if (isDemoOwnerSession()) return true;
  if (path.startsWith("/api/logistics/") || path.startsWith("/api/admin/logistics/")) return true;
  const b = (body ?? {}) as Record<string, unknown>;
  if (path === "/api/login/" && [DEMO_OWNER_USERNAME, DEMO_OWNER_EMAIL].includes(String(b.username ?? "").trim().toLowerCase())) return true;
  if (path.includes(`/${DEMO_OWNER_RESTAURANT_ID}/`)) return true;
  if (path === "/api/marketing/consent/" && /demo-customer-token/.test(auth ?? "")) return true;
  if (method === "POST" && path === "/menu/api/orders/" && Number(b.restaurant) === DEMO_OWNER_RESTAURANT_ID) return true;
  const m = path.match(/^\/menu\/api\/orders\/(\d+)\/public\/$/);
  return !!m && isOwnerDemoOrder(m[1]);
}

async function route(method: string, url: string, rawBody: unknown, auth: string | null): Promise<DemoResponse | null> {
  if (!DEMO_ENABLED || !url.startsWith(API)) return null;
  const u = new URL(url);
  const path = u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/`;
  const body = await parseBody(rawBody);
  // Kozhikode demo-restaurant orders (pickup/delivery) are tracked from browser storage.
  const pub = method === "GET" ? path.match(/^\/menu\/api\/orders\/(\d+)\/public\/$/) : null;
  if (pub && DEMO_DINER && isDemoOrder(pub[1]) && !isOwnerDemoOrder(pub[1])) {
    const o = demoGetOrder(Number(pub[1]));
    return o ? { status: 200, data: o } : { status: 404, data: { detail: "Not found" } };
  }
  if (DEMO_FORCED) {
    // Portfolio demo: every API call is answered here; nothing reaches the real server.
    const res = await handleOwnerDemo({ method, path, query: u.searchParams, body, auth });
    if (res) return res;
    console.warn(`[demo] ${method} ${path} is not modelled by the demo server`);
    return { status: 404, data: { detail: "Not available in the demo." } };
  }
  if (!DEMO_RESTAURANT || !wants(method, path, body, auth)) return null;
  const res = await handleOwnerDemo({ method, path, query: u.searchParams, body, auth });
  if (res) return res;
  // Demo owner on a route the demo doesn't model: answer like a server without the feature.
  return isDemoOwnerSession() ? { status: 404, data: { detail: "Not available in the demo yet." } } : null;
}

let installed = false;
export function installOwnerDemo() {
  if (installed || !DEMO_ENABLED || typeof window === "undefined") return;
  installed = true;

  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const method = (init?.method || (input instanceof Request ? input.method : "GET")).toUpperCase();
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    const res = await route(method, url, init?.body, headers.get("Authorization"));
    if (!res) return realFetch(input, init);
    await new Promise((r) => setTimeout(r, 120));
    const empty = res.status === 204 || res.data === null;
    return new Response(empty ? null : JSON.stringify(res.data), { status: res.status, headers: { "Content-Type": "application/json" } });
  };

  const fallback = axios.getAdapter(axios.defaults.adapter);
  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    const base = (config.baseURL ?? "").replace(/\/$/, "");
    const rel = config.url ?? "";
    const full = new URL(/^https?:/.test(rel) ? rel : `${base}${rel.startsWith("/") ? "" : "/"}${rel}`);
    Object.entries(config.params ?? {}).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== "") full.searchParams.append(k, String(v)); });
    const auth = (config.headers?.get?.("Authorization") as string | undefined) ?? null;
    const res = await route((config.method ?? "get").toUpperCase(), full.href, config.data, auth);
    if (!res) return fallback(config);
    await new Promise((r) => setTimeout(r, 120));
    const response = { data: res.data, status: res.status, statusText: String(res.status), headers: {}, config, request: {} };
    if (res.status >= 400) throw new AxiosError(`Request failed with status code ${res.status}`, AxiosError.ERR_BAD_REQUEST, config, {}, response);
    return response;
  };
  axiosClient.defaults.adapter = adapter;
}
