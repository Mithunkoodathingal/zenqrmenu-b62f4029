import { Bell, Mail, MessageCircle, Smartphone } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  useNotificationPreferences, useSaveNotificationPreferences, useTestNotificationChannel,
} from "@/hooks/useNotifications";
import { browserNotifications } from "@/lib/browserNotifications";
import { notify } from "@/lib/notify";
import type { NotificationChannel, NotificationPreferences, NotificationType } from "@/lib/api/notifications";

const EVENT_LABELS: Record<NotificationType, string> = {
  order_received: "New order received",
  order_confirmed: "Order confirmed",
  order_preparing: "Order preparing",
  order_ready: "Order ready",
  order_out_for_delivery: "Out for delivery",
  order_delivered: "Order delivered",
  refund_completed: "Refund completed",
  payment_failed: "Payment failed",
  system: "System alerts",
};

const DEFAULT_PREFS: NotificationPreferences = {
  browser_enabled: true,
  email_enabled: false,
  whatsapp_enabled: false,
  push_enabled: false,
  events: Object.keys(EVENT_LABELS).reduce((acc, k) => ({ ...acc, [k]: true }), {} as any),
};

export default function NotificationPreferencesPanel() {
  const { data } = useNotificationPreferences();
  const save = useSaveNotificationPreferences();
  const test = useTestNotificationChannel();
  const [p, setP] = useState<NotificationPreferences>(data ?? DEFAULT_PREFS);

  useEffect(() => { if (data) setP(data); }, [data]);

  const update = (patch: Partial<NotificationPreferences>) => setP((cur) => ({ ...cur, ...patch }));
  const toggleEvent = (t: NotificationType, v: boolean) => setP((cur) => ({ ...cur, events: { ...cur.events, [t]: v } }));

  const doSave = async () => {
    try { await save.mutateAsync(p); notify.success("Preferences saved"); }
    catch (e) { notify.error("Failed", e as Error); }
  };

  const doTest = async (ch: NotificationChannel) => {
    if (ch === "browser") {
      const r = await browserNotifications.request();
      if (r !== "granted") return notify.error("Permission denied");
      browserNotifications.show("ZenQRMenu", "This is a test notification.");
      return;
    }
    try { await test.mutateAsync(ch); notify.success(`Test sent via ${ch}`); }
    catch (e) { notify.error("Failed", e as Error); }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold font-heading">Notification Preferences</h2>
        <p className="text-sm text-muted-foreground">Choose how you want to be alerted about orders, payments, and refunds.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <ChannelCard
          icon={Bell} title="Browser" description="Desktop notifications while the dashboard is open."
          enabled={p.browser_enabled} onToggle={(v) => update({ browser_enabled: v })}
          onTest={() => doTest("browser")}
        />
        <ChannelCard
          icon={Mail} title="Email" description="Delivered to your inbox."
          enabled={p.email_enabled} onToggle={(v) => update({ email_enabled: v })}
          onTest={() => doTest("email")}
          extra={
            <Input placeholder="notify@restaurant.com" value={p.email_address ?? ""}
              onChange={(e) => update({ email_address: e.target.value })} />
          }
        />
        <ChannelCard
          icon={MessageCircle} title="WhatsApp" description="Sent via your WhatsApp Business number."
          enabled={p.whatsapp_enabled} onToggle={(v) => update({ whatsapp_enabled: v })}
          onTest={() => doTest("whatsapp")}
          extra={
            <Input placeholder="+91 98765 43210" value={p.whatsapp_number ?? ""}
              onChange={(e) => update({ whatsapp_number: e.target.value })} />
          }
        />
        <ChannelCard
          icon={Smartphone} title="Push (mobile app)"
          description="Coming soon. Enable to be notified once the mobile app is released."
          enabled={p.push_enabled} onToggle={(v) => update({ push_enabled: v })}
          onTest={() => notify.info("Push channel not yet available")}
          disabled
        />
      </div>

      <Card className="p-4 space-y-2">
        <h3 className="font-semibold">Events</h3>
        <p className="text-xs text-muted-foreground">Turn individual event types on or off across all enabled channels.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
          {(Object.keys(EVENT_LABELS) as NotificationType[]).map((t) => (
            <label key={t} className="flex items-center justify-between border rounded-md px-3 py-2 text-sm">
              <span>{EVENT_LABELS[t]}</span>
              <Switch checked={!!p.events?.[t]} onCheckedChange={(v) => toggleEvent(t, v)} />
            </label>
          ))}
        </div>
      </Card>

      <div className="flex justify-end">
        <Button variant="hero" onClick={doSave} disabled={save.isPending}>Save preferences</Button>
      </div>
    </div>
  );
}

function ChannelCard({ icon: Icon, title, description, enabled, onToggle, onTest, extra, disabled }: {
  icon: React.ComponentType<{ className?: string }>;
  title: string; description: string;
  enabled: boolean; onToggle: (v: boolean) => void;
  onTest: () => void; extra?: React.ReactNode; disabled?: boolean;
}) {
  return (
    <Card className={`p-4 space-y-3 ${disabled ? "opacity-70" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
            <Icon className="h-4 w-4 text-primary" />
          </div>
          <div>
            <div className="font-semibold">{title}</div>
            <div className="text-xs text-muted-foreground">{description}</div>
          </div>
        </div>
        <Switch checked={enabled} onCheckedChange={onToggle} disabled={disabled} />
      </div>
      {extra && <div><Label className="text-xs">Destination</Label>{extra}</div>}
      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={onTest} disabled={!enabled || disabled}>Send test</Button>
      </div>
    </Card>
  );
}
