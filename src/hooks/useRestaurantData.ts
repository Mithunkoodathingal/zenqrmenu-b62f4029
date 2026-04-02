import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchRestaurantProfile,
  updateRestaurantProfile,
  fetchPublicMenu,
  type RestaurantProfile,
} from "@/lib/restaurantApi";

export function useRestaurantProfile() {
  return useQuery({
    queryKey: ["restaurantProfile"],
    queryFn: fetchRestaurantProfile,
    retry: (count, error) => error.message !== "LOGIN_REQUIRED" && count < 2,
  });
}

export function useUpdateRestaurantProfile() {
  const queryClient = useQueryClient();
  return useMutation<RestaurantProfile, Error, Record<string, unknown>>({
    mutationFn: (data: Partial<RestaurantProfile> & { logo?: File | null; cover_photo?: File | null }) =>
      updateRestaurantProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["restaurantProfile"] });
    },
  });
}

export function usePublicMenu(restaurantId: string | null) {
  return useQuery({
    queryKey: ["publicMenu", restaurantId],
    queryFn: () => fetchPublicMenu(restaurantId!),
    enabled: !!restaurantId,
  });
}
