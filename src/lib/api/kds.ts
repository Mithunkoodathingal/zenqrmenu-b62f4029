import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  list: "/menu/api/kds/orders/",
  updateStatus: (id: string | number) => `/menu/api/kds/orders/${id}/status/`,
  updatePriority: (id: string | number) => `/menu/api/kds/orders/${id}/priority/`,
  updateKitchenNote: (id: string | number) => `/menu/api/kds/orders/${id}/kitchen-note/`,
};

export type KdsStatus = "pending" | "confirmed" | "preparing" | "ready" | "completed" | "cancelled";
export type KdsOrderType = "dinein" | "pickup" | "delivery";
export type KdsPriority = "normal" | "high" | "urgent";

export interface KdsItem {
  id: number | string;
  name: string;
  quantity: number;
  notes?: string;
  addons?: string[];
}

export interface KdsOrder {
  id: number | string;
  order_number: string;
  table_number?: string | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  order_type: KdsOrderType;
  status: KdsStatus;
  priority?: KdsPriority;
  payment_status?: string;
  otp_verified?: boolean;
  special_instructions?: string;
  kitchen_note?: string | null;
  sla_minutes?: number;
  items: KdsItem[];
  created_at: string;
  updated_at?: string;
}

export const kdsApi = {
  list: (params?: { restaurant_id?: string | number }) =>
    apiClient.get<KdsOrder[]>(P.list, { query: params as Record<string, unknown> }),
  updateStatus: (id: string | number, status: KdsStatus) =>
    apiClient.patch<KdsOrder>(P.updateStatus(id), { status }),
  updatePriority: (id: string | number, priority: KdsPriority) =>
    apiClient.patch<KdsOrder>(P.updatePriority(id), { priority }),
  updateKitchenNote: (id: string | number, kitchen_note: string) =>
    apiClient.patch<KdsOrder>(P.updateKitchenNote(id), { kitchen_note }),
};
