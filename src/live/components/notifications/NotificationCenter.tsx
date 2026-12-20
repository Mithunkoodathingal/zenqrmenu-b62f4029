import { useEffect } from "react";
import { Bell, Check, CheckCheck } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { Card } from "@live/components/ui/card";
import { EmptyState } from "@live/components/common/EmptyState";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "@live/hooks/useNotifications";
import { browserNotifications } from "@live/lib/browserNotifications";
import { notify } from "@live/lib/notify";

export default function NotificationCenter() {
  const { data } = useNotifications();
  const markOne = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  // Fire browser notifications for freshly-received items.
  useEffect(() => {
    if (!data) return;
    const key = "zen_last_notif_ts";
    const lastTs = Number(localStorage.getItem(key) || 0);
    let maxTs = lastTs;
    data.forEach((n) => {
      const ts = new Date(n.created_at).getTime();
      if (ts > lastTs && !n.read) {
        browserNotifications.show(n.title, n.message);
      }
      if (ts > maxTs) maxTs = ts;
    });
    if (maxTs !== lastTs) localStorage.setItem(key, String(maxTs));
  }, [data]);

  const enable = async () => {
    const r = await browserNotifications.request();
    r === "granted" ? notify.success("Browser notifications enabled") : notify.error("Permission denied");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-heading flex items-center gap-2"><Bell className="h-5 w-5" /> Notifications</h1>
          <p className="text-sm text-muted-foreground">All order, payment, and refund events in one place.</p>
        </div>
        <div className="flex gap-2">
          {browserNotifications.supported && browserNotifications.permission() !== "granted" && (
            <Button variant="outline" onClick={enable}>Enable browser alerts</Button>
          )}
          <Button variant="outline" onClick={() => markAll.mutate()}>
            <CheckCheck className="h-4 w-4 mr-1" /> Mark all read
          </Button>
        </div>
      </div>

      {!data?.length ? (
        <EmptyState title="You're all caught up" description="New notifications will appear here." />
      ) : (
        <div className="space-y-2">
          {data.map((n) => (
            <Card key={n.id} className={`p-3 flex items-start gap-3 ${!n.read ? "border-primary/50 bg-primary/5" : ""}`}>
              <div className="flex-1 min-w-0">
                <div className="font-medium">{n.title}</div>
                <div className="text-sm text-muted-foreground">{n.message}</div>
                <div className="text-xs text-muted-foreground mt-1">{new Date(n.created_at).toLocaleString()}</div>
              </div>
              {!n.read && (
                <Button size="sm" variant="ghost" onClick={() => markOne.mutate(n.id)}>
                  <Check className="h-4 w-4" />
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
