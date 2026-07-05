/** Thin wrapper around the Web Notifications API. Falls back to no-op. */
export const browserNotifications = {
  supported: typeof window !== "undefined" && "Notification" in window,
  permission(): NotificationPermission {
    if (!this.supported) return "denied";
    return Notification.permission;
  },
  async request(): Promise<NotificationPermission> {
    if (!this.supported) return "denied";
    if (Notification.permission === "granted") return "granted";
    try { return await Notification.requestPermission(); } catch { return "denied"; }
  },
  show(title: string, body?: string, options?: NotificationOptions) {
    if (!this.supported || Notification.permission !== "granted") return;
    try { new Notification(title, { body, ...options }); } catch { /* ignore */ }
  },
};
