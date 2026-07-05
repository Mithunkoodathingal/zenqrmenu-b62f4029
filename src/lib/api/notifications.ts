import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract)
const P = {
  list: "/menu/api/notifications/",
  markRead: (id: string | number) => `/menu/api/notifications/${id}/read/`,
  markAllRead: "/menu/api/notifications/read-all/",
  preferences: "/menu/api/notifications/preferences/",
  testChannel: "/menu/api/notifications/test/",
};

export type NotificationType =
  | "order_received" | "order_confirmed" | "order_preparing" | "order_ready"
  | "order_out_for_delivery" | "order_delivered"
  | "refund_completed" | "payment_failed" | "system";

export type NotificationChannel = "browser" | "email" | "whatsapp" | "push";

export interface AppNotification {
  id: number | string;
  type: NotificationType;
  title: string;
  message: string;
  order_id?: number | string;
  read: boolean;
  created_at: string;
}

export interface NotificationPreferences {
  browser_enabled: boolean;
  email_enabled: boolean;
  email_address?: string;
  whatsapp_enabled: boolean;
  whatsapp_number?: string;
  push_enabled: boolean; // future-ready
  events: Record<NotificationType, boolean>;
}

export const notificationsApi = {
  list: () => apiClient.get<AppNotification[]>(P.list),
  markRead: (id: string | number) => apiClient.post<void>(P.markRead(id)),
  markAllRead: () => apiClient.post<void>(P.markAllRead),
  getPreferences: () => apiClient.get<NotificationPreferences>(P.preferences),
  savePreferences: (payload: Partial<NotificationPreferences>) =>
    apiClient.patch<NotificationPreferences>(P.preferences, payload),
  testChannel: (channel: NotificationChannel) =>
    apiClient.post<{ ok: boolean }>(P.testChannel, { channel }),
};
