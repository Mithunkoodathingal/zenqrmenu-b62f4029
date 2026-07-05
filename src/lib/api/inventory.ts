import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  ingredients: "/menu/api/inventory/ingredients/",
  ingredient: (id: string | number) => `/menu/api/inventory/ingredients/${id}/`,
  adjust: (id: string | number) => `/menu/api/inventory/ingredients/${id}/adjust/`,
  history: "/menu/api/inventory/history/",
};

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface Ingredient {
  id: number | string;
  name: string;
  unit: string;
  stock: number;
  low_stock_threshold: number;
  status: StockStatus;
  linked_menu_item_ids?: (number | string)[];
  updated_at?: string;
}

export interface InventoryHistoryEntry {
  id: number | string;
  ingredient_id: number | string;
  ingredient_name: string;
  delta: number;
  reason?: string;
  user?: string;
  created_at: string;
}

export const inventoryApi = {
  list: () => apiClient.get<Ingredient[]>(P.ingredients),
  create: (payload: Partial<Ingredient>) => apiClient.post<Ingredient>(P.ingredients, payload),
  update: (id: string | number, payload: Partial<Ingredient>) =>
    apiClient.patch<Ingredient>(P.ingredient(id), payload),
  remove: (id: string | number) => apiClient.delete<void>(P.ingredient(id)),
  adjust: (id: string | number, delta: number, reason?: string) =>
    apiClient.post<Ingredient>(P.adjust(id), { delta, reason }),
  history: (params?: { ingredient_id?: string | number }) =>
    apiClient.get<InventoryHistoryEntry[]>(P.history, { query: params as Record<string, unknown> }),
};
