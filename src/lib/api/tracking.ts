import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  order: (id: string | number) => `/menu/api/orders/${id}/tracking/`,
  assign: (orderId: string | number) => `/menu/api/orders/${orderId}/assign/`,
  reassign: (orderId: string | number) => `/menu/api/orders/${orderId}/reassign/`,
  unassign: (orderId: string | number) => `/menu/api/orders/${orderId}/unassign/`,
};

export type TrackingStage =
  | "received" | "confirmed" | "preparing" | "ready"
  | "picked_up" | "out_for_delivery" | "delivered" | "cancelled";

export interface TrackingEvent {
  stage: TrackingStage;
  at: string;
}

export interface OrderTracking {
  order_id: number | string;
  order_number: string;
  status: TrackingStage;
  events: TrackingEvent[];
  restaurant?: { name: string; latitude: number; longitude: number; phone?: string };
  customer?: { name?: string; latitude?: number; longitude?: number; address?: string };
  partner?: {
    id: number | string;
    name: string;
    phone?: string;
    photoUrl?: string | null;
    latitude?: number;
    longitude?: number;
    updated_at?: string;
  } | null;
  eta_minutes?: number;
  remaining_distance_km?: number;
  updated_at?: string;
}

export const trackingApi = {
  get: (orderId: string | number) => apiClient.get<OrderTracking>(P.order(orderId)),
  assign:   (orderId: string | number, partnerId: string | number) =>
    apiClient.post(P.assign(orderId), { partner_id: partnerId }),
  reassign: (orderId: string | number, partnerId: string | number) =>
    apiClient.post(P.reassign(orderId), { partner_id: partnerId }),
  unassign: (orderId: string | number) => apiClient.post(P.unassign(orderId)),
};
