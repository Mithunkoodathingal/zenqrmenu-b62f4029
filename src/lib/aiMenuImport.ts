import { authHeaders, authFetch } from "./auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.zenqrmenu.com";

export interface ExtractedItem {
  id: string; // local uuid for review screen
  name: string;
  category: string;
  description: string;
  is_veg: boolean;
  price: number | null;
  image_url?: string;
}

const FOOD_PLACEHOLDER =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=70";

/**
 * Backend proxy to Unsplash/Pexels.
 * Expected: GET /menu/api/ai-import/image-search/?q=...
 *           -> { success: true, image_url: "https://..." }
 * Falls back gracefully to a placeholder image on any failure.
 */
export async function searchFoodImage(query: string): Promise<string> {
  try {
    const url = `${BASE_URL}/menu/api/ai-import/image-search/?q=${encodeURIComponent(`${query} food`)}`;
    const res = await authFetch(url, {
      headers: { Accept: "application/json", ...authHeaders() },
      credentials: "include",
    });
    if (!res.ok) return FOOD_PLACEHOLDER;
    const data = (await res.json()) as { success?: boolean; image_url?: string };
    if (data?.success && data.image_url) return data.image_url;
    return FOOD_PLACEHOLDER;
  } catch {
    return FOOD_PLACEHOLDER;
  }
}

/**
 * MOCK extraction. Simulates the AI parsing a menu file and returning
 * structured items. Replace with a real backend endpoint when ready
 * (e.g. POST /menu/api/ai-import/extract/ multipart).
 */
export async function mockExtractMenu(file: File): Promise<ExtractedItem[]> {
  // Simulate processing time proportional to file size (clamped).
  const delay = Math.min(2500, 800 + file.size / 4000);
  await new Promise((r) => setTimeout(r, delay));

  const sample: Omit<ExtractedItem, "id">[] = [
    { name: "Paneer Tikka", category: "Starters", description: "Spiced cottage cheese cubes grilled in the tandoor.", is_veg: true, price: 280 },
    { name: "Chicken 65", category: "Starters", description: "Crispy, spicy South-Indian style fried chicken.", is_veg: false, price: 320 },
    { name: "Veg Manchurian", category: "Starters", description: "Indo-Chinese vegetable balls in a tangy sauce.", is_veg: true, price: 240 },
    { name: "Butter Chicken", category: "Main Course", description: "Tender chicken in a rich tomato butter gravy.", is_veg: false, price: 420 },
    { name: "Paneer Butter Masala", category: "Main Course", description: "Cottage cheese in a creamy tomato gravy.", is_veg: true, price: 360 },
    { name: "Dal Makhani", category: "Main Course", description: "Slow-cooked black lentils with butter and cream.", is_veg: true, price: 280 },
    { name: "Garlic Naan", category: "Breads", description: "Soft tandoor-baked bread topped with garlic and butter.", is_veg: true, price: 80 },
    { name: "Butter Roti", category: "Breads", description: "Whole-wheat flatbread brushed with butter.", is_veg: true, price: 40 },
    { name: "Veg Biryani", category: "Rice", description: "Fragrant basmati rice cooked with mixed vegetables and spices.", is_veg: true, price: 280 },
    { name: "Chicken Biryani", category: "Rice", description: "Aromatic basmati rice layered with marinated chicken.", is_veg: false, price: 360 },
    { name: "Gulab Jamun", category: "Desserts", description: "Soft milk dumplings soaked in rose-cardamom syrup.", is_veg: true, price: 120 },
    { name: "Masala Chai", category: "Beverages", description: "Hot tea brewed with milk and Indian spices.", is_veg: true, price: 60 },
  ];

  return sample.map((s, i) => ({ ...s, id: `${Date.now()}-${i}` }));
}

/** Ensure every item has a usable description / category / type. */
export function sanitizeExtracted(items: ExtractedItem[]): ExtractedItem[] {
  return items.map((it) => ({
    ...it,
    name: (it.name || "").trim() || "Untitled item",
    category: (it.category || "").trim() || "Uncategorized",
    description:
      (it.description || "").trim() ||
      `Delicious ${it.is_veg ? "vegetarian" : ""} ${it.name || "dish"} freshly prepared by our chef.`.replace(/\s+/g, " ").trim(),
    is_veg: typeof it.is_veg === "boolean" ? it.is_veg : true,
    price: typeof it.price === "number" && !isNaN(it.price) ? it.price : null,
  }));
}
