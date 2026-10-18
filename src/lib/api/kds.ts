// KDS service — wired to the Django backend `/kds/` routes.
// Backend fields are `kitchen_status` / `kitchen_priority`; they are mapped to the
// UI's `status` / `priority` here (documented mapping, single place).
import { kdsApiRaw } from "@/api/kds";
import type { KDSOrder } from "@/api/types";
import { updateOrderStatus } from "@/lib/orderApi";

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

function unwrap(res: unknown): KDSOrder[] {
  if (Array.isArray(res)) return res as KDSOrder[];
  const r = res as { orders?: KDSOrder[]; results?: KDSOrder[] };
  return r?.orders ?? r?.results ?? [];
}

function mapOrder(o: KDSOrder): KdsOrder {
  const pinned = (o.kitchen_notes ?? []).find((n) => n.is_pinned) ?? (o.kitchen_notes ?? [])[0];
  return {
    id: o.id,
    order_number: o.order_number,
    table_number: o.table_number != null ? String(o.table_number) : null,
    customer_name: o.customer_name ?? null,
    customer_phone: o.customer_phone ?? null,
    order_type: (o.order_type as KdsOrderType) ?? "dinein",
    status: ((o.kitchen_status ?? o.status) as KdsStatus) ?? "pending",
    priority: (o.kitchen_priority as KdsPriority) ?? "normal",
    payment_status: o.payment_status,
    otp_verified: o.pickup_verified || o.delivery_verified,
    special_instructions: o.customer_note,
    kitchen_note: pinned?.note ?? null,
    items: (o.order_items ?? []).map((i) => ({
      id: i.id,
      name: i.food_item_name ?? i.name ?? "Item",
      quantity: i.quantity,
    })),
    created_at: o.created_at,
  };
}

export const kdsApi = {
  list: async (params?: { kitchen_status?: string; priority?: string; order_type?: string }) =>
    unwrap(await kdsApiRaw.orders(params)).map(mapOrder),
  updateStatus: async (id: string | number, status: KdsStatus) => {
    const res = await kdsApiRaw.setStatus(id, status);
    // Keep the order's workflow `status` in sync so View Order reflects KDS
    // moves. Best-effort: a failure here must not undo the KDS update.
    try {
      await updateOrderStatus(Number(id), status);
    } catch {
      /* backend may already sync the fields; ignore */
    }
    return res;
  },
  updatePriority: (id: string | number, priority: KdsPriority) => kdsApiRaw.setPriority(id, priority),
  updateKitchenNote: (id: string | number, kitchen_note: string) =>
    kdsApiRaw.addNote(id, {
      note: kitchen_note,
      note_type: "kitchen",
      is_internal: true,
      is_pinned: true,
    }),
  statistics: () => kdsApiRaw.statistics(),
};
