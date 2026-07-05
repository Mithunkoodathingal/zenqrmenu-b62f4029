import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { inventoryApi, type Ingredient } from "@/lib/api/inventory";

const KEYS = { all: ["inventory"] as const, history: ["inventoryHistory"] as const };

export function useIngredients() {
  return useQuery<Ingredient[]>({ queryKey: KEYS.all, queryFn: inventoryApi.list });
}
export function useInventoryHistory(ingredientId?: string | number) {
  return useQuery({
    queryKey: [...KEYS.history, ingredientId ?? "all"],
    queryFn: () => inventoryApi.history(ingredientId ? { ingredient_id: ingredientId } : undefined),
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
    mutationFn: ({ id, delta, reason }: { id: string | number; delta: number; reason?: string }) =>
      inventoryApi.adjust(id, delta, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: KEYS.history });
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
