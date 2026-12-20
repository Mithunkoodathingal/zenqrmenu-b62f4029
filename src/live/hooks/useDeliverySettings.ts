import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deliveryApi,
  type DeliveryQuote,
  type DeliveryZoneSettings,
  type NearbyRestaurant,
  type RestaurantLocation,
} from "@live/lib/api/delivery";

export const DELIVERY_KEYS = {
  location: ["restaurantLocation"] as const,
  zone: ["deliveryZone"] as const,
  nearby: (lat: number, lng: number) => ["nearbyRestaurants", lat, lng] as const,
  quote: (rid: number, lat: number, lng: number, sub?: number) =>
    ["deliveryQuote", rid, lat, lng, sub] as const,
};

export function useRestaurantLocation() {
  return useQuery<RestaurantLocation | null, Error>({
    queryKey: DELIVERY_KEYS.location,
    queryFn: async () => {
      try {
        return await deliveryApi.getLocation();
      } catch (e) {
        if ((e as Error).message === "LOGIN_REQUIRED") throw e;
        return null; // endpoint may 404 until backend ships it
      }
    },
    retry: false,
  });
}

export function useSaveRestaurantLocation() {
  const qc = useQueryClient();
  return useMutation<RestaurantLocation, Error, RestaurantLocation>({
    mutationFn: deliveryApi.saveLocation,
    onSuccess: (data) => qc.setQueryData(DELIVERY_KEYS.location, data),
  });
}

export function useDeliveryZone() {
  return useQuery<DeliveryZoneSettings | null, Error>({
    queryKey: DELIVERY_KEYS.zone,
    queryFn: async () => {
      try {
        return await deliveryApi.getZone();
      } catch (e) {
        if ((e as Error).message === "LOGIN_REQUIRED") throw e;
        return null;
      }
    },
    retry: false,
  });
}

export function useSaveDeliveryZone() {
  const qc = useQueryClient();
  return useMutation<DeliveryZoneSettings, Error, Partial<DeliveryZoneSettings>>({
    mutationFn: deliveryApi.saveZone,
    onSuccess: (data) => qc.setQueryData(DELIVERY_KEYS.zone, data),
  });
}

export function useNearbyRestaurants(coords: { latitude: number; longitude: number } | null, sort?: string) {
  return useQuery<NearbyRestaurant[], Error>({
    queryKey: coords ? DELIVERY_KEYS.nearby(coords.latitude, coords.longitude) : ["nearbyRestaurants", "idle"],
    queryFn: () => deliveryApi.nearby({ ...coords!, sort }),
    enabled: !!coords,
    staleTime: 30_000,
  });
}

export function useDeliveryQuote(input: { restaurantId: number; latitude: number; longitude: number; subtotal?: number } | null) {
  return useQuery<DeliveryQuote, Error>({
    queryKey: input
      ? DELIVERY_KEYS.quote(input.restaurantId, input.latitude, input.longitude, input.subtotal)
      : ["deliveryQuote", "idle"],
    queryFn: () =>
      deliveryApi.quote({
        restaurant_id: input!.restaurantId,
        latitude: input!.latitude,
        longitude: input!.longitude,
        subtotal: input!.subtotal,
      }),
    enabled: !!input,
  });
}
