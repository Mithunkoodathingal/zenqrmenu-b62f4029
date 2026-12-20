import { authHeaders, authFetch } from "./auth";
import { isDemoTable, demoMenu } from "@live/lib/demo/demoData";
import { isDemoOwnerSession } from "@live/lib/demo/owner/db";
import { normalizePricing } from "@live/lib/pricing";
import { extractMenuItemType, resolveMenuItemIsVeg } from "./menuItemType";
import { parseCuisines } from "./restaurantCuisines";
export { parseCuisines } from "./restaurantCuisines";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.orbitdine.com";

// ─── Cuisines ───

export const CUISINE_OPTIONS = [
  "North Indian", "South Indian", "Kerala", "Chinese", "Arabian", "Italian", "Continental",
  "Fast Food", "Biryani", "Seafood", "Bakery", "Desserts", "Cafe", "Beverages", "Street Food", "Thai",
] as const;

/** Only accept real Google Maps / Business links. */
export function isGoogleBusinessUrl(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    return /(^|\.)google\.[a-z.]+$/.test(u.hostname) || u.hostname === "maps.app.goo.gl" || u.hostname === "g.page";
  } catch { return false; }
}

// ─── Types ───

export interface RestaurantProfile {
  id: number;
  name: string;
  cuisine_type?: string;
  cuisines?: string[] | string;
  address?: string;
  phone?: string;
  email?: string;
  google_business_url?: string;
  about?: string;
  logo?: string | null;
  cover_image?: string | null;
  slug?: string;
}

export interface PublicMenuData {
  restaurant: {
    id?: number;
    name: string;
    address?: string;
    logo?: string | null;
    cover_image?: string | null;
    phone?: string;
    email?: string;
    cuisines?: string[];
    google_business_url?: string;
  };
  table_number?: string;
  /** Branch whose menu this is (the branch the scanned table belongs to). */
  branch_id?: number | string | null;
  branch_name?: string | null;
  categories: { id: number; name: string }[];
  items: {
    id: number;
    name: string;
    price: number;
    description: string;
    category: number;
    is_available: boolean;
    image?: string | null;
    is_veg?: boolean;
    addons?: { id: number; name: string; price: number }[];
    /** Optional "was" price shown struck through; `price` is what the diner pays. */
    original_price?: number | null;
    unavailable_reason?: string | null;
  }[];
}

type RawCategory = {
  id?: number | string;
  name?: string;
};

type RawMenuItem = {
  id?: number | string;
  name?: string;
  price?: number | string;
  description?: string;
  category?: number | string | RawCategory | null;
  category_id?: number | string | null;
  is_available?: boolean;
  available?: boolean;
  is_paused?: boolean;
  image?: string | null;
  image_url?: string | null;
  is_veg?: boolean;
  veg?: boolean;
  food_type?: string | null;
  foodType?: string | null;
  food_item_type?: string | null;
  foodItemType?: string | null;
  fooditem_type?: string | null;
  fooditemType?: string | null;
  item_type?: string | null;
  itemType?: string | null;
  addons?: unknown;
};

function toNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function normalizeCategory(category: RawCategory | null | undefined) {
  const id = toNumber(category?.id);
  const name = category?.name?.trim();
  if (!id || !name) return null;
  return { id, name };
}

function normalizeItem(item: RawMenuItem) {
  const id = toNumber(item.id);
  const name = item.name?.trim();
  const price = toNumber(item.price) ?? 0;
  const normalizedType = extractMenuItemType(item.description);

  const categoryId =
    toNumber(item.category_id) ??
    toNumber(typeof item.category === "object" && item.category ? item.category.id : item.category);

  if (!id || !name || !categoryId) return null;

  return {
    id,
    name,
    price,
    description: normalizedType.description,
    category: categoryId,
    is_available:
      typeof item.is_paused === "boolean"
        ? !item.is_paused
        : item.is_available ?? item.available ?? true,
    image: item.image ?? item.image_url ?? null,
    original_price: normalizePricing({ price, original_price: (item as { original_price?: number | string | null }).original_price }).original_price,
    is_veg: resolveMenuItemIsVeg(
      item.description,
      item.is_veg,
      item.veg,
      item.food_type,
      item.foodType,
      item.food_item_type,
      item.foodItemType,
      item.fooditem_type,
      item.fooditemType,
      item.item_type,
      item.itemType,
    ),
    addons: Array.isArray(item.addons)
      ? (item.addons as { id?: unknown; name?: unknown; price?: unknown }[])
          .map((a) => ({ id: toNumber(a?.id) ?? 0, name: String(a?.name ?? "").trim(), price: toNumber(a?.price) ?? 0 }))
          .filter((a) => a.id > 0 && a.name)
      : [],
  };
}

function normalizePublicMenuData(data: any): PublicMenuData {
  const restaurantSource = data?.restaurant ?? data?.profile ?? data?.restaurant_profile ?? data ?? {};
  const tableSource = data?.table ?? data?.restaurant_table ?? data?.table_details ?? {};
  const rawItems =
    data?.items ??
    data?.menu_items ??
    data?.menuItems ??
    data?.products ??
    data?.results?.items ??
    [];

  const items = Array.isArray(rawItems)
    ? rawItems
        .map((item) => normalizeItem(item as RawMenuItem))
        .filter((item): item is NonNullable<typeof item> => item !== null)
    : [];

  const rawCategories =
    data?.categories ??
    data?.category_list ??
    data?.results?.categories ??
    [];

  const categoriesFromResponse = Array.isArray(rawCategories)
    ? rawCategories
        .map((category) => normalizeCategory(category as RawCategory))
        .filter((category): category is NonNullable<typeof category> => category !== null)
    : [];

  const inferredCategories = items.reduce<PublicMenuData["categories"]>((acc, item) => {
    const rawCategory = Array.isArray(rawItems)
      ? (rawItems.find((entry: RawMenuItem) => toNumber(entry.id) === item.id)?.category as RawCategory | undefined)
      : undefined;

    const normalized =
      typeof rawCategory === "object" && rawCategory ? normalizeCategory(rawCategory) : null;

    if (normalized && !acc.some((category) => category.id === normalized.id)) {
      acc.push(normalized);
    }

    return acc;
  }, []);

  return {
    restaurant: {
      id: toNumber(restaurantSource.id),
      name: restaurantSource.name?.trim() || "Restaurant",
      address: restaurantSource.address?.trim() || "",
      logo: restaurantSource.logo_url ?? restaurantSource.logo ?? restaurantSource.logoUrl ?? null,
      cover_image:
        restaurantSource.cover_image_url ??
        restaurantSource.cover_image ??
        restaurantSource.cover_photo ??
        restaurantSource.cover_photo_url ??
        null,
      phone: restaurantSource.phone?.trim?.() || undefined,
      email: restaurantSource.email?.trim?.() || undefined,
      cuisines: parseCuisines(restaurantSource.cuisines ?? restaurantSource.cuisine_type),
      google_business_url: restaurantSource.google_business_url?.trim?.() || undefined,
    },
    table_number: String(
      tableSource?.table_number ?? data?.table_number ?? data?.table_no ?? tableSource?.number ?? ""
    ).trim() || undefined,
    branch_id: data?.branch_id ?? tableSource?.branch_id ?? tableSource?.branch ?? data?.branch?.id ?? null,
    branch_name: data?.branch_name ?? tableSource?.branch_name ?? data?.branch?.name ?? null,
    categories: categoriesFromResponse.length > 0 ? categoriesFromResponse : inferredCategories,
    items,
  };
}

export function resolveImageUrl(image?: string | null): string | undefined {
  const rawValue = typeof image === "string" ? image.trim() : "";
  if (!hasValidImagePath(rawValue)) {
    if (rawValue) {
      console.warn("[resolveImageUrl] rejecting non-image value:", rawValue.substring(0, 80));
    }
    return undefined;
  }

  const v = rawValue;
  if (/^https?:\/\//i.test(v) || /^blob:/i.test(v) || /^data:image\//i.test(v)) return v;
  return `${BASE_URL}${v.startsWith("/") ? "" : "/"}${v}`;
}

// ─── Restaurant Profile (auth required) ───

function pickRestaurantPayload(data: any) {
  if (Array.isArray(data)) return data[0] ?? {};
  if (data?.restaurant) return data.restaurant;
  if (data?.profile) return data.profile;
  if (Array.isArray(data?.results)) return data.results[0] ?? {};
  return data;
}

function hasValidImagePath(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const v = value.trim();
  if (!v) return false;
  // Reject HTML/text blobs
  if (v.startsWith("<") || v.includes("<html") || v.includes("<!DOCTYPE")) return false;
  if (v.length > 1000) return false;
  if (/^blob:/i.test(v) || /^data:image\//i.test(v)) return true;
  // Accept absolute http(s) URLs only when they look like real media assets
  if (/^https?:\/\//i.test(v)) {
    try {
      const parsed = new URL(v);
      const pathname = parsed.pathname.toLowerCase();
      return pathname.includes("/media/") || /\.(png|jpe?g|webp|gif|svg|avif)$/i.test(pathname);
    } catch {
      return false;
    }
  }
  if (v.includes("/media/")) return true;
  if (/\.(png|jpe?g|webp|gif|svg|avif)(\?.*)?$/i.test(v)) return true;
  return false;
}

export function isValidImagePath(value: unknown): value is string {
  return hasValidImagePath(value);
}

function pickImageField(...candidates: unknown[]): string | null {
  for (const c of candidates) {
    if (isValidImagePath(c)) return c as string;
  }
  return null;
}

function normalizeProfile(raw: any): RestaurantProfile {
  if (!raw || typeof raw !== "object") return raw;
  const logo = pickImageField(raw.logo_url, raw.logo, raw.logoUrl);
  const cover = pickImageField(
    raw.cover_image_url,
    raw.cover_image,
    raw.cover_photo,
    raw.cover_photo_url,
  );
  console.log("[normalizeProfile] logo resolved:", logo, "cover resolved:", cover);
  return { ...raw, logo, cover_image: cover };
}

export async function fetchRestaurantProfile(): Promise<RestaurantProfile> {
  const res = await authFetch(`${BASE_URL}/menu/api/restaurant/`, {
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error("Failed to fetch restaurant profile");
  const data = await res.json();
  const picked = pickRestaurantPayload(data);
  console.log("FULL RESTAURANT RESPONSE", picked);
  console.log("LOGO", picked?.logo);
  console.log("LOGO_URL", picked?.logo_url);
  return normalizeProfile(picked);
}

function buildRestaurantProfileFormData(data: Record<string, unknown>): FormData {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (value instanceof File || value instanceof Blob) {
      formData.append(key, value);
      return;
    }
    formData.append(key, String(value));
  });

  return formData;
}

export type UploadProgressHandler = (info: {
  loaded: number;
  total: number;
  percent: number | null;
}) => void;

function xhrUpload(
  url: string,
  method: "PUT" | "POST",
  formData: FormData,
  token: string | null,
  onProgress?: UploadProgressHandler
): Promise<{ status: number; body: string }> {
  if (isDemoOwnerSession()) {
    // TEMPORARY demo owner: go through fetch so the in-browser demo server answers.
    return fetch(url, { method, body: formData, headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then(async (r) => ({ status: r.status, body: await r.text() }));
  }
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.setRequestHeader("Accept", "application/json");
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.withCredentials = true;

    xhr.upload.onprogress = (e) => {
      const percent = e.lengthComputable ? Math.round((e.loaded / e.total) * 100) : null;
      onProgress?.({ loaded: e.loaded, total: e.total, percent });
    };
    xhr.upload.onload = () => onProgress?.({ loaded: 1, total: 1, percent: 100 });

    xhr.onload = () => resolve({ status: xhr.status, body: xhr.responseText });
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.ontimeout = () => reject(new Error("Upload timed out"));
    xhr.timeout = 120000;

    xhr.send(formData);
  });
}

async function submitRestaurantProfile(
  method: "PUT" | "POST",
  data: Record<string, unknown>,
  onProgress?: UploadProgressHandler
): Promise<RestaurantProfile> {
  const formData = buildRestaurantProfileFormData(data);
  const fdSummary: string[] = [];
  formData.forEach((v, k) => {
    if (v instanceof File) fdSummary.push(`${k}=File(${v.name},${v.size}B,${v.type})`);
    else fdSummary.push(`${k}=${String(v).slice(0, 40)}`);
  });
  console.log(`[submitRestaurantProfile] sending ${method} via XHR:`, fdSummary);

  const { getToken, refreshAccessToken } = await import("./auth");
  let token = getToken();
  let result = await xhrUpload(`${BASE_URL}/menu/api/restaurant/`, method, formData, token, onProgress);

  if (result.status === 401) {
    console.warn("[submitRestaurantProfile] 401, refreshing and retrying");
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      token = getToken();
      const retryFormData = buildRestaurantProfileFormData(data);
      result = await xhrUpload(`${BASE_URL}/menu/api/restaurant/`, method, retryFormData, token, onProgress);
    }
  }

  console.log(`[submitRestaurantProfile] ${method} response status:`, result.status);

  if (result.status === 401) throw new Error("LOGIN_REQUIRED");

  if (result.status < 200 || result.status >= 300) {
    const error = new Error(
      `Failed to ${method === "POST" ? "create" : "update"} restaurant profile`
    ) as Error & { status?: number; detail?: string };
    error.status = result.status;
    error.detail = result.body;
    throw error;
  }

  const responseData = JSON.parse(result.body);
  const picked = pickRestaurantPayload(responseData);
  console.log(`[submitRestaurantProfile] ${method} success`, picked);
  return normalizeProfile(picked);
}

export async function updateRestaurantProfile(
  data: Record<string, unknown>,
  onProgress?: UploadProgressHandler
): Promise<RestaurantProfile> {
  console.log("[updateRestaurantProfile] called with keys:", Object.keys(data));
  try {
    const result = await submitRestaurantProfile("PUT", data, onProgress);
    console.log("[updateRestaurantProfile] PUT succeeded");
    return result;
  } catch (error) {
    const status = (error as { status?: number })?.status;
    console.error("[updateRestaurantProfile] PUT threw", { status, error });

    if (status === 404 || status === 405) {
      console.warn(`[updateRestaurantProfile] PUT failed with ${status}, retrying as POST`);
      return submitRestaurantProfile("POST", data, onProgress);
    }

    throw error;
  }
}

// ─── Tables (auth required) ───

export interface RestaurantTable {
  id: number;
  table_number: number | string;
  qr_code?: string;
  /** Branch the table (and so its QR code and menu) belongs to. */
  branch_id?: number | string | null;
  branch_name?: string | null;
}

export async function fetchTables(): Promise<RestaurantTable[]> {
  const res = await authFetch(`${BASE_URL}/menu/api/tables/`, {
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error("Failed to fetch tables");
  return res.json();
}

export async function createTable(tableNumber: number, branch?: number | string | null): Promise<RestaurantTable> {
  const res = await authFetch(`${BASE_URL}/menu/api/tables/`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(branch != null ? { table_number: tableNumber, branch } : { table_number: tableNumber }),
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) {
    let msg = "Failed to create table";
    try {
      const body = await res.json();
      msg = body?.error || body?.detail || body?.message || JSON.stringify(body);
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export async function deleteTable(tableId: number): Promise<void> {
  const res = await authFetch(`${BASE_URL}/menu/api/tables/${tableId}/`, {
    method: "DELETE",
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (res.status === 204 || res.ok) return;
  let msg = "Failed to delete table";
  try {
    const body = await res.json();
    msg = body?.error || body?.detail || body?.message || msg;
  } catch {}
  throw new Error(msg);
}

// ─── Public Menu (no auth) ───

export async function fetchPublicMenu(tableId: string): Promise<PublicMenuData> {
  if (isDemoTable(tableId)) return demoMenu(tableId);
  const url = `${BASE_URL}/menu/api/table/${tableId}/`;
  let res: Response;
  try {
    res = await fetch(url, { headers: { Accept: "application/json" } });
  } catch (err) {
    console.error("[fetchPublicMenu] network error", url, err);
    throw new Error(`Network error reaching ${url}. Check CORS / connectivity.`);
  }
  if (!res.ok) {
    let detail = "";
    try { detail = await res.text(); } catch {}
    console.error("[fetchPublicMenu] non-OK", res.status, url, detail);
    if (res.status === 404) throw new Error(`Table #${tableId} not found on server.`);
    throw new Error(`Menu fetch failed (${res.status}): ${detail.slice(0, 200)}`);
  }
  const data = await res.json();
  console.log("[fetchPublicMenu] raw API response:", JSON.stringify(data).substring(0, 2000));
  return normalizePublicMenuData(data);
}
