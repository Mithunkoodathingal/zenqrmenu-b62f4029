// Delivery zone + quote APIs (restaurant-owned).
// TODO(backend-contract): confirm exact paths & payloads with Django team.
import { apiClient } from "@live/lib/apiClient";
import { isDemoRestaurant, demoDeliveryQuote } from "@live/lib/demo/demoData";

export interface DeliveryZoneSettings {
  enable_delivery: boolean;
  enable_pickup: boolean;
  enable_dinein_payment: boolean;
  max_delivery_km: number;
  free_delivery_km: number;
  charge_per_extra_km: number;
  minimum_delivery_order: number;
  average_prep_minutes: number;
}

export interface RestaurantLocation {
  latitude: number | null;
  longitude: number | null;
  address: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  phone_country_code?: string;
}

export interface DeliveryQuote {
  distance_km: number;
  inside_area: boolean;
  delivery_charge: number;
  free_delivery_remaining_km: number;
  estimated_prep_minutes: number;
  estimated_delivery_minutes: number;
  minimum_order_amount: number;
  currency_code: string;
  currency_symbol: string;
}

// TODO(backend-contract) — paths below are inferred from prompt.
const PATHS = {
  location: "/menu/api/restaurant/location/",
  zone: "/menu/api/restaurant/delivery-zone/",
  quote: "/menu/api/delivery/quote/",
  nearby: "/menu/api/restaurants/nearby/",
};

export const deliveryApi = {
  getLocation: () => apiClient.get<RestaurantLocation>(PATHS.location),
  saveLocation: (payload: RestaurantLocation) =>
    apiClient.put<RestaurantLocation>(PATHS.location, payload),

  getZone: () => apiClient.get<DeliveryZoneSettings>(PATHS.zone),
  saveZone: (payload: Partial<DeliveryZoneSettings>) =>
    apiClient.put<DeliveryZoneSettings>(PATHS.zone, payload),

  quote: (payload: {
    restaurant_id: number;
    latitude: number;
    longitude: number;
    subtotal?: number;
  }) => isDemoRestaurant(payload.restaurant_id) ? Promise.resolve(demoDeliveryQuote(payload.restaurant_id, payload.latitude, payload.longitude)) : apiClient.post<DeliveryQuote>(PATHS.quote, payload, { auth: false }),

  nearby: (params: { latitude: number; longitude: number; sort?: string }) =>
    apiClient.get<NearbyRestaurant[]>(PATHS.nearby, { query: params, auth: false }),
};

export interface NearbyRestaurant {
  max_delivery_km?: number;
  latitude?: number | null;
  longitude?: number | null;
  cuisine?: string[];
  is_open?: boolean;
  href?: string;
  address?: string;
  working_hours?: import("@live/lib/workingHours").WorkingHours | null;
  offers?: string[];
  catering_available?: boolean;
  id: number;
  name: string;
  logo?: string | null;
  cover_image?: string | null;
  distance_km: number;
  inside_delivery_area: boolean;
  free_delivery_km: number;
  charge_per_extra_km: number;
  minimum_delivery_order: number;
  pickup_available: boolean;
  delivery_available: boolean;
  average_prep_minutes: number;
  rating?: number;
  currency_symbol?: string;
}
