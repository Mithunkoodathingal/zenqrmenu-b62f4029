import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  ingredients: "/menu/api/inventory/ingredients/",
  ingredient: (id: string | number) => `/menu/api/inventory/ingredients/${id}/`,
  adjust: (id: string | number) => `/menu/api/inventory/ingredients/${id}/adjust/`,
  purchase: (id: string | number) => `/menu/api/inventory/ingredients/${id}/purchase/`,
  history: "/menu/api/inventory/history/",
  purchases: "/menu/api/inventory/purchases/",
};

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";
export type StockAdjustReason = "restock" | "waste" | "correction" | "consumed" | "other";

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
  reason?: StockAdjustReason | string;
  note?: string;
  user?: string;
  created_at: string;
}

export interface PurchaseRecord {
  id: number | string;
  ingredient_id: number | string;
  ingredient_name: string;
  quantity: number;
  unit_cost: number;
  total_cost: number;
  supplier?: string;
  invoice_no?: string;
  purchased_at: string;
}

export const inventoryApi = {
  list: () => apiClient.get<Ingredient[]>(P.ingredients),
  create: (payload: Partial<Ingredient>) => apiClient.post<Ingredient>(P.ingredients, payload),
  update: (id: string | number, payload: Partial<Ingredient>) =>
    apiClient.patch<Ingredient>(P.ingredient(id), payload),
  remove: (id: string | number) => apiClient.delete<void>(P.ingredient(id)),
  adjust: (id: string | number, delta: number, reason?: StockAdjustReason, note?: string) =>
    apiClient.post<Ingredient>(P.adjust(id), { delta, reason, note }),
  recordPurchase: (id: string | number, payload: Partial<PurchaseRecord>) =>
    apiClient.post<PurchaseRecord>(P.purchase(id), payload),
  history: (params?: { ingredient_id?: string | number }) =>
    apiClient.get<InventoryHistoryEntry[]>(P.history, { query: params as Record<string, unknown> }),
  purchases: (params?: { ingredient_id?: string | number }) =>
    apiClient.get<PurchaseRecord[]>(P.purchases, { query: params as Record<string, unknown> }),
};
