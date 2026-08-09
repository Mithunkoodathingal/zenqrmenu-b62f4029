import { http } from "./client";
import type { Order } from "./types";

export interface CreateOrderPayload {
  table?: number | string | null;
  restaurant?: number | string;
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  customer_note?: string;
  order_type?: string;
  customer_address?: string;
  customer_city?: string;
  customer_state?: string;
  customer_pincode?: string;
  delivery_latitude?: number;
  delivery_longitude?: number;
  scheduled_time?: string;
  items: { food_item_id: number | string; quantity: number; selected_addons_ids?: (number | string)[] }[];
}

export const ordersApi = {
  /** Owner dashboard order feed. */
  list: (params?: Record<string, unknown>) =>
    http.get<Order[] | { orders: Order[]; results?: Order[] }>("/menu/api/orders/", { params }),

  /** PUBLIC — QR customers place orders without logging in. */
  create: (payload: CreateOrderPayload) =>
    http.post<Order>("/menu/api/orders/", payload, { skipAuth: true }),

  get: (id: number | string) => http.get<Order>(`/menu/api/orders/${id}/`),

  update: (id: number | string, payload: Record<string, unknown>) =>
    http.patch<Order>(`/menu/api/orders/${id}/`, payload),

  replace: (id: number | string, payload: Record<string, unknown>) =>
    http.put<Order>(`/menu/api/orders/${id}/`, payload),

  remove: (id: number | string) => http.delete(`/menu/api/orders/${id}/`),

  /** PUBLIC — customer order tracking. */
  publicStatus: (id: number | string) =>
    http.get<Order & Record<string, unknown>>(`/menu/api/orders/${id}/public/`, { skipAuth: true }),
};
