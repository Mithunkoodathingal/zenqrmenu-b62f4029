import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { inventoryApi, type Ingredient, type LedgerKind, type PurchaseRecord, type StockAdjustReason } from "@live/lib/api/inventory";
import { useBranches } from "@live/context/BranchContext";

const KEYS = {
  all: ["inventory"] as const,
  history: ["inventoryHistory"] as const,
  purchases: ["inventoryPurchases"] as const,
  reservations: ["inventoryReservations"] as const,
};

/** Inventory always follows the branch picked in the dashboard header. */
export function useActiveBranchId() {
  const { activeBranch } = useBranches();
  return activeBranch?.id;
}

function useInvalidateAll() {
  const qc = useQueryClient();
  return () => Object.values(KEYS).forEach((k) => qc.invalidateQueries({ queryKey: k }));
}

export function useIngredients() {
  const branch = useActiveBranchId();
  return useQuery<Ingredient[]>({ queryKey: [...KEYS.all, branch], queryFn: () => inventoryApi.list(branch) });
}
export function useInventoryHistory(ingredientId?: string | number, kind?: LedgerKind) {
  const branch = useActiveBranchId();
  return useQuery({
    queryKey: [...KEYS.history, branch, ingredientId ?? "all", kind ?? "all"],
    queryFn: () => inventoryApi.history({ ingredient_id: ingredientId, branch, kind }),
  });
}
export function useInventoryPurchases(ingredientId?: string | number) {
  const branch = useActiveBranchId();
  return useQuery({
    queryKey: [...KEYS.purchases, branch, ingredientId ?? "all"],
    queryFn: () => inventoryApi.purchases({ ingredient_id: ingredientId, branch }),
  });
}
export function useStockReservations() {
  const branch = useActiveBranchId();
  return useQuery({ queryKey: [...KEYS.reservations, branch], queryFn: () => inventoryApi.reservations(branch) });
}
export function useSaveIngredient() {
  const branch = useActiveBranchId();
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (v: { id?: string | number; payload: Partial<Ingredient> }) =>
      v.id ? inventoryApi.update(v.id, v.payload, branch) : inventoryApi.create(v.payload, branch),
    onSuccess: invalidate,
  });
}
export function useAdjustStock() {
  const branch = useActiveBranchId();
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: ({ id, delta, reason, note }: { id: string | number; delta: number; reason?: StockAdjustReason; note?: string }) =>
      inventoryApi.adjust(id, delta, reason, note, branch),
    onSuccess: invalidate,
  });
}
export function useRecordPurchase() {
  const branch = useActiveBranchId();
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string | number; payload: Partial<PurchaseRecord> }) =>
      inventoryApi.recordPurchase(id, payload, branch),
    onSuccess: invalidate,
  });
}
export function useDeleteIngredient() {
  const invalidate = useInvalidateAll();
  return useMutation({ mutationFn: (id: string | number) => inventoryApi.remove(id), onSuccess: invalidate });
}
