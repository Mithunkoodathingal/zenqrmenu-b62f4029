import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  list: "/menu/api/reviews/",
  detail: (id: string | number) => `/menu/api/reviews/${id}/`,
  reply: (id: string | number) => `/menu/api/reviews/${id}/reply/`,
  moderate: (id: string | number) => `/menu/api/reviews/${id}/moderate/`,
  summary: "/menu/api/reviews/summary/",
};

export interface Review {
  id: number | string;
  order_id?: number | string;
  customer_name?: string;
  restaurant_rating?: number;
  food_rating?: number;
  delivery_rating?: number;
  comment?: string;
  photos?: string[];
  reply?: string | null;
  status: "pending" | "approved" | "hidden";
  created_at: string;
}

export interface ReviewSummary {
  average_restaurant: number;
  average_food: number;
  average_delivery: number;
  total_reviews: number;
}

export const reviewsApi = {
  list: (params?: { status?: string }) => apiClient.get<Review[]>(P.list, { query: params }),
  reply: (id: string | number, reply: string) =>
    apiClient.post<Review>(P.reply(id), { reply }),
  moderate: (id: string | number, status: "approved" | "hidden") =>
    apiClient.post<Review>(P.moderate(id), { status }),
  summary: () => apiClient.get<ReviewSummary>(P.summary),
  submit: (payload: Partial<Review>) => apiClient.post<Review>(P.list, payload, { auth: false }),
};
