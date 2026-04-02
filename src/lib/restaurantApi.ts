import { authHeaders } from "./auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://www.zenqrmenu.com";

// ─── Types ───

export interface RestaurantProfile {
  id: number;
  name: string;
  cuisine_type?: string;
  address?: string;
  phone?: string;
  logo?: string | null;
  cover_photo?: string | null;
  slug?: string;
}

export interface PublicMenuData {
  restaurant: {
    name: string;
    logo?: string | null;
    cover_photo?: string | null;
  };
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
  }[];
}

export function resolveImageUrl(image?: string | null): string | undefined {
  if (!image) return undefined;
  if (/^https?:\/\//i.test(image)) return image;
  return `${BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

// ─── Restaurant Profile (auth required) ───

export async function fetchRestaurantProfile(): Promise<RestaurantProfile> {
  const res = await fetch(`${BASE_URL}/menu/api/restaurant/`, {
    headers: { Accept: "application/json", ...authHeaders() },
    credentials: "include",
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error("Failed to fetch restaurant profile");
  return res.json();
}

export async function updateRestaurantProfile(
  data: Partial<RestaurantProfile> & { logo?: File | null; cover_photo?: File | null }
): Promise<RestaurantProfile> {
  const headers: Record<string, string> = { Accept: "application/json", ...authHeaders() };
  const hasFile = data.logo instanceof File || data.cover_photo instanceof File;

  let body: BodyInit;
  if (hasFile) {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value === undefined) return;
      if (value === null) { formData.append(key, ""); return; }
      if (value instanceof File) { formData.append(key, value); return; }
      formData.append(key, String(value));
    });
    body = formData;
  } else {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(data);
  }

  const res = await fetch(`${BASE_URL}/menu/api/restaurant/`, {
    method: "PATCH",
    headers,
    credentials: "include",
    body,
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error("Failed to update restaurant profile");
  return res.json();
}

// ─── Public Menu (no auth) ───

export async function fetchPublicMenu(restaurantId: string): Promise<PublicMenuData> {
  const res = await fetch(`${BASE_URL}/menu/api/public/${restaurantId}/`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error("Menu not found");
  return res.json();
}
