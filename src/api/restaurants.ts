import { http, toFormData } from "./client";
import type { NearbyRestaurant, Restaurant } from "./types";

export const restaurantsApi = {
  /** Public restaurant list (backend route is the API root). */
  listPublic: () =>
    http.get<{ success: boolean; count: number; restaurants: Restaurant[] }>("/", { skipAuth: true }),

  /** Public restaurant detail. */
  detail: (id: number | string) =>
    http.get<Restaurant | { restaurant: Restaurant }>(`/restaurants/${id}/`, { skipAuth: true }),

  /** Current owner's restaurant — dashboard bootstrap. */
  mine: () => http.get<Restaurant | { restaurant: Restaurant }>("/my/"),

  create: (data: Record<string, unknown>) =>
    http.post<Restaurant | { restaurant: Restaurant }>("/restaurants/", toFormData(data)),

  update: (restaurantId: number | string, data: Record<string, unknown>, useForm = true) =>
    http.patch<Restaurant | { restaurant: Restaurant }>(
      `/${restaurantId}/update/`,
      useForm ? toFormData(data) : data
    ),

  remove: (restaurantId: number | string) => http.delete(`/${restaurantId}/delete/`),

  nearby: (latitude: number, longitude: number) =>
    http.get<{ success: boolean; count: number; restaurants: NearbyRestaurant[] }>("/nearby/", {
      params: { latitude, longitude },
    }),
};
