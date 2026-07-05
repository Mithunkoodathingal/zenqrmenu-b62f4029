import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  list: "/menu/api/notifications/",
  markRead: (id: string | number) => `/menu/api/notifications/${id}/read/`,
  markAllRead: "/menu/api/notifications/read-all/",
};

export type NotificationType =
  | "order_received" | "order_confirmed" | "order_preparing" | "order_ready"
  | "order_out_for_delivery" | "order_delivered"
  | "refund_completed" | "payment_failed" | "system";

export interface AppNotification {
  id: number | string;
  type: NotificationType;
  title: string;
  message: string;
  order_id?: number | string;
  read: boolean;
  created_at: string;
}

export const notificationsApi = {
  list: () => apiClient.get<AppNotification[]>(P.list),
  markRead: (id: string | number) => apiClient.post<void>(P.markRead(id)),
  markAllRead: () => apiClient.post<void>(P.markAllRead),
};
