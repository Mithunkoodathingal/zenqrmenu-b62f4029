// JWT auth: access token in memory, refresh token in localStorage.
// Auto-attaches Authorization: Bearer <access>. On 401, refreshes and retries once.

const REFRESH_KEY = "refresh";
const LEGACY_REFRESH_KEY = "zen_refresh_token";
const ACCESS_MIRROR_KEY = "access"; // mirrored for legacy reads only (e.g., devtools)
const USER_KEY = "zen_user";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.zenqrmenu.com";

// ── In-memory access token ──
let accessToken: string | null = null;

export function getToken(): string | null {
  if (accessToken) return accessToken;
  // Soft fallback: hydrate from mirror if present (e.g., after hot reload)
  const mirrored = typeof localStorage !== "undefined" ? localStorage.getItem(ACCESS_MIRROR_KEY) : null;
  if (mirrored) accessToken = mirrored;
  return accessToken;
}

export function setToken(token: string): void {
  accessToken = token;
  try {
    // Mirror for legacy code paths/devtools inspection. Cleared on logout.
    localStorage.setItem(ACCESS_MIRROR_KEY, token);
  } catch {
    /* ignore */
  }
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY) || localStorage.getItem(LEGACY_REFRESH_KEY);
}

export function setRefreshToken(token: string): void {
  localStorage.setItem(REFRESH_KEY, token);
  localStorage.setItem(LEGACY_REFRESH_KEY, token);
}

export function clearToken(): void {
  accessToken = null;
  localStorage.removeItem(ACCESS_MIRROR_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(LEGACY_REFRESH_KEY);
  localStorage.removeItem("zen_access_token"); // legacy cleanup
}

/** Build Authorization header if access token exists */
export function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const value = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`))
    ?.split("=")[1];
  return value ? decodeURIComponent(value) : null;
}

// ── Stored user (for UI hydration) ──
export function getStoredUser(): { username: string; email: string } | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: { username: string; email: string }): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredUser(): void {
  localStorage.removeItem(USER_KEY);
}

// ── Refresh logic (deduped) ──
let refreshInFlight: Promise<boolean> | null = null;

export async function refreshAccessToken(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;

  const refresh = getRefreshToken();
  if (!refresh) return false;

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/auth/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });

      if (!res.ok) {
        clearToken();
        clearStoredUser();
        return false;
      }

      const data = await res.json();
      if (data.access) {
        setToken(data.access);
        // SimpleJWT may rotate refresh tokens
        if (data.refresh) setRefreshToken(data.refresh);
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

/** Fetch wrapper: auto-attaches Bearer, refreshes + retries once on 401. */
export async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const buildHeaders = (): Headers => {
    const h = new Headers(options.headers);
    const token = getToken();
    if (token) {
      h.set("Authorization", `Bearer ${token}`);
    } else {
      console.warn("[authFetch] No access token in memory for:", url);
    }
    const method = (options.method || "GET").toUpperCase();
    if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
      const csrfToken = getCookie("csrftoken");
      if (csrfToken) h.set("X-CSRFToken", csrfToken);
    }
    return h;
  };

  const method = (options.method || "GET").toUpperCase();
  let headers = buildHeaders();
  console.log(
    `[authFetch] ${method} ${url} | Auth: ${headers.has("Authorization") ? "Bearer ***" : "MISSING"}`
  );

  let res = await fetch(url, { ...options, headers });

  // Only refresh on 401 (token invalid/expired). 403 means authenticated but forbidden — do not retry.
  if (res.status === 401) {
    console.warn(`[authFetch] 401 on ${url} — attempting token refresh`);
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers = buildHeaders();
      res = await fetch(url, { ...options, headers });
      console.log(`[authFetch] retry status: ${res.status}`);
    } else {
      console.error("[authFetch] Refresh failed — user must re-login");
    }
  }

  return res;
}
