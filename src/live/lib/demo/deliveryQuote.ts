import type { DeliveryQuote } from "@live/lib/api/delivery";
import { distanceKm } from "@live/lib/geocoding";
export function calculateDemoDeliveryQuote(restaurant: { latitude: number; longitude: number; max_km: number; free_km: number; per_km: number; minimum: number; prep: number; enabled: boolean }, customer: { latitude: number; longitude: number }): DeliveryQuote {
  const distance = distanceKm({ lat: restaurant.latitude, lng: restaurant.longitude }, { lat: customer.latitude, lng: customer.longitude });
  const inside = restaurant.enabled && distance <= restaurant.max_km;
  return { distance_km: Math.round(distance * 10) / 10, inside_area: inside, delivery_charge: inside ? Math.round(Math.max(0, distance - restaurant.free_km) * restaurant.per_km) : 0, free_delivery_remaining_km: Math.max(0, restaurant.free_km - distance), estimated_prep_minutes: restaurant.prep, estimated_delivery_minutes: Math.max(10, Math.round(distance * 3)), minimum_order_amount: restaurant.minimum, currency_code: "INR", currency_symbol: "₹" };
}