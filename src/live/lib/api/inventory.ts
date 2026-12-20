import { apiClient } from "@live/lib/apiClient";

// TODO(backend-contract): Django must expose the same routes. Stock is kept
// per ingredient *per branch* (`?branch=` / `branch` in the body; main branch
// when omitted). Stock is only changed through adjust/purchase/order events so
// the history ledger stays complete.
const P = {
  ingredients: "/menu/api/inventory/ingredients/",
  ingredient: (id: string | number) => `/menu/api/inventory/ingredients/${id}/`,
  adjust: (id: string | number) => `/menu/api/inventory/ingredients/${id}/adjust/`,
  purchase: (id: string | number) => `/menu/api/inventory/ingredients/${id}/purchase/`,
  history: "/menu/api/inventory/history/",
  purchases: "/menu/api/inventory/purchases/",
  reservations: "/menu/api/inventory/reservations/",
};

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";
export type StockAdjustReason = "restock" | "waste" | "correction" | "consumed" | "other";
export type LedgerKind = "adjustment" | "purchase" | "reserve" | "release" | "deduct" | "opening";
export type BranchId = string | number | undefined;

export interface Ingredient {
  id: number | string;
  name: string;
  unit: string;
  /** On hand at the selected branch. */
  stock: number;
  /** Held for confirmed orders that aren't completed yet. */
  reserved?: number;
  /** stock − reserved: what new orders can use. */
  available?: number;
  low_stock_threshold: number;
  unit_cost?: number;
  sku?: string;
  status: StockStatus;
  branch_id?: number | string;
  branch_name?: string;
  linked_menu_item_ids?: (number | string)[];
  updated_at?: string;
}

export interface InventoryHistoryEntry {
  id: number | string;
  ingredient_id: number | string;
  ingredient_name: string;
  unit?: string;
  delta: number;
  kind?: LedgerKind;
  reason?: StockAdjustReason | string;
  note?: string;
  user?: string;
  order_id?: number | null;
  branch_name?: string;
  on_hand_after?: number;
  reserved_after?: number;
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
  branch_name?: string;
  purchased_at: string;
}

export interface StockReservation {
  order_id: number;
  order_number?: string;
  order_status?: string;
  branch_name?: string;
  lines: { ingredient_id: number; ingredient_name?: string; unit?: string; quantity: number }[];
}

const q = (branch: BranchId, extra?: Record<string, unknown>) => ({ query: { branch, ...extra } });

export const inventoryApi = {
  list: (branch?: BranchId) => apiClient.get<Ingredient[]>(P.ingredients, q(branch)),
  create: (payload: Partial<Ingredient>, branch?: BranchId) => apiClient.post<Ingredient>(P.ingredients, { ...payload, branch }),
  update: (id: string | number, payload: Partial<Ingredient>, branch?: BranchId) =>
    apiClient.patch<Ingredient>(P.ingredient(id), { ...payload, branch }),
  remove: (id: string | number) => apiClient.delete<void>(P.ingredient(id)),
  adjust: (id: string | number, delta: number, reason?: StockAdjustReason, note?: string, branch?: BranchId) =>
    apiClient.post<Ingredient>(P.adjust(id), { delta, reason, note, branch }),
  recordPurchase: (id: string | number, payload: Partial<PurchaseRecord>, branch?: BranchId) =>
    apiClient.post<PurchaseRecord>(P.purchase(id), { ...payload, branch }),
  history: (params?: { ingredient_id?: string | number; branch?: BranchId; kind?: LedgerKind }) =>
    apiClient.get<InventoryHistoryEntry[]>(P.history, { query: params as Record<string, unknown> }),
  purchases: (params?: { ingredient_id?: string | number; branch?: BranchId }) =>
    apiClient.get<PurchaseRecord[]>(P.purchases, { query: params as Record<string, unknown> }),
  reservations: (branch?: BranchId) => apiClient.get<StockReservation[]>(P.reservations, q(branch)),
};
