import { useQuery } from "@tanstack/react-query";
import { plannedApi } from "@live/lib/api/planned";
export function usePublicRestaurant(id: number) {
  return useQuery({ queryKey: ["public-restaurant", id], queryFn: () => plannedApi.publicRestaurant(id), enabled: !!id, retry: false });
}