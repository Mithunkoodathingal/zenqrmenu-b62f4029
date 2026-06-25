import { authHeaders, authFetch, getToken, refreshAccessToken } from "./auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.zenqrmenu.com";

export interface ExtractedItem {
  id: string; // local uuid for review screen
  name: string;
  category: string;
  description: string;
  is_veg: boolean;
  price: number | null;
  image_url?: string;            // preview URL (object URL or remote)
  image_file?: File | null;      // downloaded image, sent to createMenuItem
  image_search_term?: string;    // primary search term from backend
  image_search_terms?: string[]; // alternates
  confidence?: number;
}

export const FOOD_PLACEHOLDER =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=70";

interface RawExtractedItem {
  category?: string;
  item_name?: string;
  description?: string;
  veg_or_nonveg?: string;
  price?: number | string | null;
  confidence?: number;
  image_search_term?: string;
  image_search_terms?: string[];
}

/**
 * Real AI extraction via Django backend.
 * POST /menu/api/ai-import/extract/  (multipart/form-data, field: file)
 */
export async function extractMenuFromFile(file: File): Promise<ExtractedItem[]> {
  const form = new FormData();
  form.append("file", file);

  const url = `${BASE_URL}/menu/api/ai-import/extract/`;

  // Use XHR-free path: authFetch handles JWT refresh on 401.
  const res = await authFetch(url, {
    method: "POST",
    headers: { Accept: "application/json", ...authHeaders() },
    credentials: "include",
    body: form,
  });

  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) {
    throw new Error("Unable to read menu. Please try another image or PDF.");
  }

  let data: { success?: boolean; items?: RawExtractedItem[] };
  try {
    data = await res.json();
  } catch {
    throw new Error("Unable to read menu. Please try another image or PDF.");
  }

  if (!data?.success || !Array.isArray(data.items) || data.items.length === 0) {
    throw new Error("Unable to read menu. Please try another image or PDF.");
  }

  return data.items.map((raw, i) => {
    const isVeg = (raw.veg_or_nonveg || "").toLowerCase().includes("non") ? false : true;
    const priceNum =
      raw.price === null || raw.price === undefined || raw.price === ""
        ? null
        : Number(raw.price);
    return {
      id: `${Date.now()}-${i}`,
      name: (raw.item_name || "").trim() || "Untitled item",
      category: (raw.category || "").trim() || "Uncategorized",
      description: (raw.description || "").trim(),
      is_veg: isVeg,
      price: Number.isFinite(priceNum as number) ? (priceNum as number) : null,
      confidence: raw.confidence,
      image_search_term: raw.image_search_term,
      image_search_terms: raw.image_search_terms,
    };
  });
}

/**
 * Backend proxy to Unsplash/Pexels.
 * GET /menu/api/ai-import/image-search/?q=...  → { success, image_url }
 */
export async function searchFoodImage(query: string): Promise<string | null> {
  try {
    const url = `${BASE_URL}/menu/api/ai-import/image-search/?q=${encodeURIComponent(query)}`;
    const res = await authFetch(url, {
      headers: { Accept: "application/json", ...authHeaders() },
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { success?: boolean; image_url?: string };
    if (data?.success && data.image_url) return data.image_url;
    return null;
  } catch {
    return null;
  }
}

/** Download a remote image and wrap it as a File so we can upload it locally. */
export async function downloadImageAsFile(url: string, name: string): Promise<File | null> {
  try {
    const res = await fetch(url, { credentials: "omit" });
    if (!res.ok) return null;
    const blob = await res.blob();
    const ext = (blob.type.split("/")[1] || "jpg").split(";")[0];
    const safe = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "dish";
    return new File([blob], `${safe}.${ext}`, { type: blob.type || "image/jpeg" });
  } catch {
    return null;
  }
}

/** Fetch the best image for an item: search → download → File + preview URL. */
export async function fetchImageForItem(
  item: Pick<ExtractedItem, "name" | "image_search_term" | "image_search_terms">,
): Promise<{ image_url?: string; image_file?: File | null }> {
  const query =
    item.image_search_terms?.[0] ||
    item.image_search_term ||
    `${item.name} food`;

  const remoteUrl = await searchFoodImage(query);
  if (!remoteUrl) {
    return { image_url: FOOD_PLACEHOLDER, image_file: null };
  }
  const file = await downloadImageAsFile(remoteUrl, item.name);
  if (!file) {
    // Could not download — keep remote URL just for preview, no upload file.
    return { image_url: remoteUrl, image_file: null };
  }
  return { image_url: URL.createObjectURL(file), image_file: file };
}

// Re-export auth helpers used internally (avoid unused-import lint).
void getToken;
void refreshAccessToken;
