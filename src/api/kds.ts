import { http } from "./client";
import type { KDSOrder, KDSStatistics, KitchenNote } from "./types";

export const kdsApiRaw = {
  orders: (params?: { kitchen_status?: string; priority?: string; order_type?: string }) =>
    http.get<KDSOrder[] | { orders: KDSOrder[]; results?: KDSOrder[] }>("/kds/orders/", { params }),

  setStatus: (orderId: number | string, kitchen_status: string) =>
    http.patch<KDSOrder>(`/kds/orders/${orderId}/status/`, { kitchen_status }),

  setPriority: (orderId: number | string, kitchen_priority: string) =>
    http.patch<KDSOrder>(`/kds/orders/${orderId}/priority/`, { kitchen_priority }),

  addNote: (
    orderId: number | string,
    payload: { note: string; note_type?: string; is_internal?: boolean; is_pinned?: boolean }
  ) => http.post<KitchenNote>(`/kds/orders/${orderId}/notes/`, payload),

  statistics: () => http.get<KDSStatistics>("/kds/statistics/"),
};

export const kitchenNotesApi = {
  list: (params?: {
    order_id?: number | string;
    note_type?: string;
    is_internal?: boolean;
    is_pinned?: boolean;
  }) => http.get<KitchenNote[] | { notes: KitchenNote[] }>("/kitchen/notes/", { params }),
  create: (payload: Record<string, unknown>) => http.post<KitchenNote>("/kitchen/notes/", payload),
  update: (noteId: number | string, payload: Record<string, unknown>) =>
    http.patch<KitchenNote>(`/kitchen/notes/${noteId}/`, payload),
  /** Backend archives the note (not a hard delete). */
  archive: (noteId: number | string) => http.delete(`/kitchen/notes/${noteId}/`),
};
