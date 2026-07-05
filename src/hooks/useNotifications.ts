import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi, type NotificationChannel, type NotificationPreferences } from "@/lib/api/notifications";

const KEYS = { all: ["notifications"] as const, prefs: ["notificationPreferences"] as const };

export function useNotifications(pollingMs = 30_000) {
  return useQuery({ queryKey: KEYS.all, queryFn: notificationsApi.list, refetchInterval: pollingMs });
}
export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string | number) => notificationsApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
export function useNotificationPreferences() {
  return useQuery({ queryKey: KEYS.prefs, queryFn: notificationsApi.getPreferences, retry: false });
}
export function useSaveNotificationPreferences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<NotificationPreferences>) => notificationsApi.savePreferences(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.prefs }),
  });
}
export function useTestNotificationChannel() {
  return useMutation({
    mutationFn: (channel: NotificationChannel) => notificationsApi.testChannel(channel),
  });
}
