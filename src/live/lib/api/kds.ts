// KDS service — wired to the Django backend.
// Status contract (verified against https://api.orbitdine.com/api/schema/):
//   Order.status (PATCH /menu/api/orders/{id}/) accepts exactly:
//     pending | confirmed | preparing | ready | completed | cancelled
//   /kds/orders/{id}/status/ takes `kitchen_status`, but that field is not
//   declared in the published schema and its accepted values are undocumented.
// Order.status is therefore the authoritative workflow field shared by KDS and
// View Order. kitchen_status is mirrored best-effort so kitchen-only backend
// features stay informed, but its rejection never fails a move.
import { kdsApiRaw } from "@live/api/kds";
import { ordersApi } from "@live/api/orders";
import type { KDSOrder } from "@live/api/types";

export type KdsStatus = "pending" | "confirmed" | "preparing" | "ready" | "completed" | "cancelled";
export type KdsOrderType = "dinein" | "pickup" | "delivery";
export type KdsPriority = "low" | "normal" | "high" | "urgent";

export const KDS_STATUSES: KdsStatus[] = ["pending", "confirmed", "preparing", "ready", "completed", "cancelled"];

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

function asStatus(v: unknown): KdsStatus | null {
  return typeof v === "string" && (KDS_STATUSES as string[]).includes(v) ? (v as KdsStatus) : null;
}

function addonNames(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((a) => (typeof a === "string" ? a : (a as { name?: string; addon_name?: string })?.name ?? (a as { addon_name?: string })?.addon_name))
    .filter((x): x is string => !!x);
}

export function mapOrder(o: KDSOrder): KdsOrder {
  const pinned = (o.kitchen_notes ?? []).find((n) => n.is_pinned) ?? (o.kitchen_notes ?? [])[0];
  return {
    id: o.id,
    order_number: o.order_number ?? String(o.id),
    table_number: o.table_number != null ? String(o.table_number) : null,
    customer_name: o.customer_name ?? null,
    customer_phone: o.customer_phone ?? null,
    order_type: (o.order_type as KdsOrderType) ?? "dinein",
    // Order.status is authoritative (shared with View Order).
    status: asStatus(o.status) ?? asStatus(o.kitchen_status) ?? "pending",
    priority: (o.kitchen_priority as KdsPriority) ?? "normal",
    payment_status: o.payment_status,
    otp_verified: o.pickup_verified || o.delivery_verified,
    special_instructions: o.customer_note || undefined,
    kitchen_note: pinned?.note ?? null,
    items: (o.order_items ?? []).map((i) => ({
      id: i.id,
      name: i.food_item_name ?? i.name ?? "Item",
      quantity: i.quantity,
      addons: addonNames((i as unknown as { selected_addons?: unknown }).selected_addons),
    })),
    created_at: o.created_at,
  };
}

/** Pull a human-readable message out of a DRF error response. */
export function drfErrorMessage(err: unknown): string {
  const e = err as { response?: { status?: number; data?: unknown }; message?: string };
  const data = e?.response?.data;
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    if (typeof d.detail === "string") return d.detail;
    if (typeof d.error === "string") return d.error;
    if (typeof d.message === "string") return d.message;
    const parts = Object.entries(d).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`);
    if (parts.length) return parts.join(" · ");
  }
  if (typeof data === "string" && data.length < 300) return data;
  return e?.message || "Request failed";
}

export const kdsApi = {
  list: async (params?: { kitchen_status?: string; priority?: string; order_type?: string }) =>
    unwrap(await kdsApiRaw.orders(params)).map(mapOrder),

  /** Authoritative move: PATCH Order.status, then mirror kitchen_status. */
  updateStatus: async (id: string | number, status: KdsStatus) => {
    let updated: KDSOrder;
    try {
      updated = (await ordersApi.update(id, { status })) as KDSOrder;
    } catch (err) {
      if (import.meta.env.DEV) {
        console.error("[KDS] status update rejected", { id, status, response: (err as { response?: unknown }).response });
      }
      throw new Error(drfErrorMessage(err));
    }
    try {
      await kdsApiRaw.setStatus(id, status);
    } catch (err) {
      if (import.meta.env.DEV) {
        console.warn("[KDS] kitchen_status mirror rejected (order status already saved)", {
          id, status, response: (err as { response?: { data?: unknown } }).response?.data,
        });
      }
    }
    return updated;
  },

  updatePriority: async (id: string | number, priority: KdsPriority) => {
    try {
      return await kdsApiRaw.setPriority(id, priority);
    } catch (err) {
      throw new Error(drfErrorMessage(err));
    }
  },
  updateKitchenNote: async (id: string | number, kitchen_note: string) => {
    try {
      return await kdsApiRaw.addNote(id, { note: kitchen_note, note_type: "kitchen", is_internal: true, is_pinned: true });
    } catch (err) {
      throw new Error(drfErrorMessage(err));
    }
  },
  statistics: () => kdsApiRaw.statistics(),
};
