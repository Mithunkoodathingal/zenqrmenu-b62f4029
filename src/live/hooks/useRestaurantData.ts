import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchRestaurantProfile,
  updateRestaurantProfile,
  fetchPublicMenu,
  fetchTables,
  createTable,
  deleteTable,
  type RestaurantProfile,
} from "@live/lib/restaurantApi";

export function useRestaurantProfile() {
  return useQuery({
    queryKey: ["restaurant"],
    queryFn: fetchRestaurantProfile,
    retry: (count, error) => error.message !== "LOGIN_REQUIRED" && count < 2,
  });
}

export type UpdateRestaurantVars = {
  data: Record<string, unknown>;
  onProgress?: (info: { loaded: number; total: number; percent: number | null }) => void;
};

export function useUpdateRestaurantProfile() {
  const queryClient = useQueryClient();
  return useMutation<RestaurantProfile, Error, UpdateRestaurantVars | Record<string, unknown>>({
    mutationFn: (vars) => {
      const isWrapped =
        vars && typeof vars === "object" && "data" in vars && typeof (vars as UpdateRestaurantVars).data === "object";
      if (isWrapped) {
        const { data, onProgress } = vars as UpdateRestaurantVars;
        return updateRestaurantProfile(data, onProgress);
      }
      return updateRestaurantProfile(vars as Record<string, unknown>);
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["publicMenu"] });
      // Backend auto-activates the free plan on restaurant creation. Refetch both
      // restaurant and subscription BEFORE resolving so the dashboard doesn't
      // briefly see stale "no subscription" state and bounce to pricing.
      await Promise.all([
        queryClient.refetchQueries({ queryKey: ["restaurant"], exact: true }),
        queryClient.refetchQueries({ queryKey: ["subscriptionStatus"], exact: true }),
      ]);
    },
  });
}

export function useTables() {
  return useQuery({
    queryKey: ["tables"],
    queryFn: fetchTables,
    retry: (count, error) => error.message !== "LOGIN_REQUIRED" && count < 2,
  });
}

export function useCreateTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (t: number | { number: number; branch?: number | string | null }) =>
      typeof t === "number" ? createTable(t) : createTable(t.number, t.branch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tables"] });
    },
  });
}

export function useDeleteTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tableId: number) => deleteTable(tableId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tables"] });
    },
  });
}

export function usePublicMenu(tableId: string | null) {
  return useQuery({
    queryKey: ["publicMenu", tableId],
    queryFn: () => fetchPublicMenu(tableId!),
    enabled: !!tableId,
    staleTime: 0,
  });
}
