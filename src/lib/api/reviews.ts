import { customerSession, plannedApi } from "./planned";
import { canUseCustomerBenefits } from "@/lib/customerRules";
import { isDemoRestaurant, demoReviews } from "@/lib/demo/demoData";
import { apiClient } from "@/lib/apiClient";

// Django: OwnerReviewListAPIView (GET /api/reviews/), ReviewDetailAPIView (PATCH),
// ReviewListCreateAPIView (public GET/POST per restaurant).
const P = {
  ownerList: "/api/reviews/",
  detail: (id: string | number) => `/api/reviews/${id}/`,
  publicList: (restaurantId: string | number) => `/api/restaurants/${restaurantId}/reviews/`,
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
  /** Backend publishes reviews immediately, so "pending" never occurs. */
  status: "pending" | "approved" | "hidden";
  created_at: string;
}

/** Backend stores one overall rating only; food/delivery are not tracked. */
export interface ReviewSummary {
  average_restaurant: number;
  average_food?: number;
  average_delivery?: number;
  total_reviews: number;
}

export interface PublicReviewList {
  count: number;
  average_rating: number;
  reviews: Review[];
}

interface BackendReview {
  id: number;
  customer_name: string;
  rating: number;
  comment: string;
  owner_response: string;
  created_at: string;
  is_published?: boolean;
  order_id?: number | null;
}

interface OwnerListResponse {
  reviews: BackendReview[];
  average_rating: number | string;
  total_reviews: number;
}

function fromBackend(r: BackendReview): Review {
  return {
    id: r.id,
    order_id: r.order_id ?? undefined,
    customer_name: r.customer_name,
    restaurant_rating: r.rating,
    comment: r.comment,
    reply: r.owner_response || null,
    status: r.is_published === false ? "hidden" : "approved",
    created_at: r.created_at,
  };
}

const STATUS_TO_BACKEND: Record<string, string> = { approved: "published", hidden: "hidden" };

export const reviewsApi = {
  list: async (params?: { status?: string }) => {
    if (params?.status === "pending") return [] as Review[];
    const res = await apiClient.get<OwnerListResponse>(P.ownerList, {
      query: { status: params?.status ? STATUS_TO_BACKEND[params.status] : undefined },
    });
    return (res?.reviews ?? []).map(fromBackend);
  },
  reply: async (id: string | number, reply: string) => {
    const res = await apiClient.patch<{ review: BackendReview }>(P.detail(id), { owner_response: reply });
    return fromBackend(res.review);
  },
  moderate: async (id: string | number, status: "approved" | "hidden") => {
    const res = await apiClient.patch<{ review: BackendReview }>(P.detail(id), { is_published: status === "approved" });
    return fromBackend(res.review);
  },
  summary: async (): Promise<ReviewSummary> => {
    const res = await apiClient.get<OwnerListResponse>(P.ownerList);
    return { average_restaurant: Number(res?.average_rating ?? 0), total_reviews: res?.total_reviews ?? 0 };
  },
  /** Public: GET /api/restaurants/<id>/reviews/ → published reviews only. */
  publicList: async (restaurantId: string | number): Promise<PublicReviewList> => {
    if (isDemoRestaurant(restaurantId)) return demoReviews(restaurantId) as unknown as PublicReviewList;
    const res = await apiClient.get<{ count: number; average_rating: number | string; reviews: BackendReview[] }>(
      P.publicList(restaurantId),
      { auth: false },
    );
    return {
      count: res?.count ?? 0,
      average_rating: Number(res?.average_rating ?? 0),
      reviews: (res?.reviews ?? []).map(fromBackend),
    };
  },
  submit: async (restaurantId: string | number, payload: { rating: number; comment?: string; customer_name?: string; customer_email?: string; order_id?: number | string }) => {
    if (!canUseCustomerBenefits(customerSession.get())) throw new Error("Sign in with a verified customer account to review an order.");
    const orderId = Number(payload.order_id);
    if (!orderId) throw new Error("Choose a completed order from your account to review.");
    const eligibility = await plannedApi.reviewEligibility(orderId);
    if (!eligibility.eligible) throw new Error(eligibility.reason || "This order is not eligible for a review.");
    return plannedApi.submitVerifiedReview(orderId, { rating: payload.rating, comment: payload.comment ?? "" });
  },
};
