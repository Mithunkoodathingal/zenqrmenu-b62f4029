// Order tracking — wired to the Django backend public order-status endpoint.
// Live partner GPS / ETA are only present if the backend includes them; nothing
// is fabricated client-side.
import { ordersApi } from "@live/api/orders";
import { deliveryPartnersApi } from "@live/lib/api/deliveryPartners";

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
  /** Exactly what the server sent, for the shared diner status mapping. */
  raw_status?: string;
  kitchen_status?: string;
  order_type?: string;
  payment_method?: string;
  payment_status?: string;
  handover_code?: string | null;
  /** "porter" when Porter issued the code with its booking and its driver will ask for it. */
  handover_code_source?: "orbitdine" | "porter" | null;
  handover_confirmed?: boolean;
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

function mapTracking(o: any): OrderTracking {
  const status = (o.delivery_status === "out_for_delivery" ? "out_for_delivery" : o.status ?? "received") as TrackingStage;
  const events: TrackingEvent[] = Array.isArray(o.status_history)
    ? o.status_history.map((e: any) => ({ stage: e.status, at: e.created_at ?? e.at }))
    : [{ stage: status, at: o.updated_at ?? o.created_at ?? new Date().toISOString() }];

  return {
    order_id: o.id,
    order_number: o.order_number,
    status,
    raw_status: status,
    kitchen_status: o.kitchen_status,
    order_type: o.order_type === "dine_in" ? "dinein" : o.order_type,
    payment_method: o.payment_method,
    payment_status: o.payment_status,
    handover_code: o.handover_code,
    handover_code_source: o.handover_code_source ?? null,
    handover_confirmed: o.handover_confirmed ?? !!o.handover_confirmed_at,
    events,
    restaurant: o.restaurant_name
      ? {
          name: o.restaurant_name,
          latitude: Number(o.restaurant_latitude ?? 0),
          longitude: Number(o.restaurant_longitude ?? 0),
          phone: o.restaurant_phone,
        }
      : undefined,
    customer: {
      name: o.customer_name,
      latitude: o.delivery_latitude != null ? Number(o.delivery_latitude) : undefined,
      longitude: o.delivery_longitude != null ? Number(o.delivery_longitude) : undefined,
      address: o.customer_address,
    },
    partner: o.delivery_partner
      ? {
          id: o.delivery_partner.id,
          name: o.delivery_partner.name,
          phone: o.delivery_partner.phone,
          photoUrl: o.delivery_partner.photo ?? null,
          latitude: o.delivery_partner.latitude != null ? Number(o.delivery_partner.latitude) : undefined,
          longitude: o.delivery_partner.longitude != null ? Number(o.delivery_partner.longitude) : undefined,
          updated_at: o.delivery_partner.updated_at,
        }
      : null,
    eta_minutes: o.eta_minutes ?? undefined,
    remaining_distance_km: o.remaining_distance_km ?? undefined,
    updated_at: o.updated_at,
  };
}

export const trackingApi = {
  get: async (orderId: string | number): Promise<OrderTracking> =>
    mapTracking(await ordersApi.publicStatus(orderId)),

  /** Status changes go through the standard order update endpoint. */
  setStatus: (orderId: string | number, status: TrackingStage) =>
    ordersApi.update(orderId, { status }),

  assign: (orderId: string | number, partnerId: string | number) =>
    deliveryPartnersApi.assignOrder(orderId, partnerId),
  /** Backend refuses assign while one exists, so reassign = unassign + assign. */
  reassign: async (orderId: string | number, partnerId: string | number) => {
    await deliveryPartnersApi.unassignOrder(orderId);
    return deliveryPartnersApi.assignOrder(orderId, partnerId);
  },
  unassign: (orderId: string | number) => deliveryPartnersApi.unassignOrder(orderId),
};
