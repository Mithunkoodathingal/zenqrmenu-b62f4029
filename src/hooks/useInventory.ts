import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { inventoryApi, type Ingredient, type PurchaseRecord, type StockAdjustReason } from "@/lib/api/inventory";

const KEYS = {
  all: ["inventory"] as const,
  history: ["inventoryHistory"] as const,
  purchases: ["inventoryPurchases"] as const,
};

export function useIngredients() {
  return useQuery<Ingredient[]>({ queryKey: KEYS.all, queryFn: inventoryApi.list });
}
export function useInventoryHistory(ingredientId?: string | number) {
  return useQuery({
    queryKey: [...KEYS.history, ingredientId ?? "all"],
    queryFn: () => inventoryApi.history(ingredientId ? { ingredient_id: ingredientId } : undefined),
  });
}
export function useInventoryPurchases(ingredientId?: string | number) {
  return useQuery({
    queryKey: [...KEYS.purchases, ingredientId ?? "all"],
    queryFn: () => inventoryApi.purchases(ingredientId ? { ingredient_id: ingredientId } : undefined),
  });
}
export function useSaveIngredient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id?: string | number; payload: Partial<Ingredient> }) =>
      v.id ? inventoryApi.update(v.id, v.payload) : inventoryApi.create(v.payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
export function useAdjustStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, delta, reason, note }: { id: string | number; delta: number; reason?: StockAdjustReason; note?: string }) =>
      inventoryApi.adjust(id, delta, reason, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: KEYS.history });
    },
  });
}
export function useRecordPurchase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string | number; payload: Partial<PurchaseRecord> }) =>
      inventoryApi.recordPurchase(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: KEYS.history });
      qc.invalidateQueries({ queryKey: KEYS.purchases });
    },
  });
}
export function useDeleteIngredient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string | number) => inventoryApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
