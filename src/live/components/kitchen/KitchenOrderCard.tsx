import { useEffect, useState } from "react";
import { Card } from "@live/components/ui/card";
import { Badge } from "@live/components/ui/badge";
import { Button } from "@live/components/ui/button";
import { Textarea } from "@live/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@live/components/ui/popover";
import {
  Clock, Utensils, ShoppingBag, Bike, ShieldCheck, ShieldAlert,
  IndianRupee, Flag, StickyNote, Copy, Check,
} from "lucide-react";
import { StatusBadge } from "@live/components/common/StatusBadge";
import type { KdsOrder, KdsPriority } from "@live/lib/api/kds";
import { useUpdateKdsKitchenNote, useUpdateKdsPriority } from "@live/hooks/useKds";
import { notify } from "@live/lib/notify";

/** Human-readable elapsed time: 5m, 1h 25m, 2d 3h. */
export function formatElapsed(iso: string, now = Date.now()): string {
  const mins = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ${mins % 60}m`;
  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h`;
}

const typeIcon = { dinein: Utensils, pickup: ShoppingBag, delivery: Bike };

const PRIORITY_STYLE: Record<string, string> = {
  low: "bg-muted text-muted-foreground",
  normal: "bg-muted text-muted-foreground",
  high: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  urgent: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",
};

interface Props {
  order: KdsOrder;
  onDragStart?: (id: KdsOrder["id"], e: React.DragEvent) => void;
  onClick?: () => void;
}

export function KitchenOrderCard({ order, onDragStart, onClick }: Props) {
  const Icon = typeIcon[order.order_type] || Utensils;
  const sla = order.sla_minutes ?? 20;

  // Re-render every 30s so the elapsed timer stays fresh.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const ageMin = Math.max(0, Math.floor((now - new Date(order.created_at).getTime()) / 60000));
  const overdue = ageMin >= sla && order.status !== "completed" && order.status !== "ready";
  const warning = !overdue && ageMin >= sla * 0.75;

  const priorityBorder =
    order.priority === "urgent" ? "border-l-red-500"
    : order.priority === "high" ? "border-l-orange-500"
    : overdue ? "border-l-red-500"
    : warning ? "border-l-yellow-500"
    : "border-l-transparent";

  const priorityMut = useUpdateKdsPriority();
  const noteMut = useUpdateKdsKitchenNote();
  const [noteDraft, setNoteDraft] = useState(order.kitchen_note ?? "");
  const [noteOpen, setNoteOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const setPriority = (p: KdsPriority) => priorityMut.mutate({ id: order.id, priority: p });

  const copyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(order.order_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      notify.error("Copy failed", "Could not copy the order number.");
    }
  };

  return (
    <Card
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(order.id));
        e.dataTransfer.effectAllowed = "move";
        onDragStart?.(order.id, e);
      }}
      onClick={onClick}
      className={`p-3 shadow-card cursor-grab active:cursor-grabbing border-l-4 ${priorityBorder}`}
    >
      {/* Header: short order number (same as View Order) + elapsed timer */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Icon className="h-4 w-4 shrink-0 text-primary" />
          <span className="font-bold text-base leading-none whitespace-nowrap" title={order.order_number}>
            #{order.id}
          </span>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); copyOrderNumber(); }}
            className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
            title={`Copy full order number (${order.order_number})`}
            aria-label="Copy full order number"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
        <div
          className={`flex items-center gap-1 text-xs shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 bg-muted ${
            overdue ? "text-red-600 font-semibold" : warning ? "text-yellow-600" : "text-muted-foreground"
          }`}
          title={`Elapsed / SLA ${sla}m`}
        >
          <Clock className="h-3 w-3" />
          {formatElapsed(order.created_at, now)}
          {overdue && <span className="text-[10px]">/ {sla}m</span>}
        </div>
      </div>

      {/* Order details */}
      <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
        {order.order_type === "dinein" && order.table_number && (
          <span className="font-semibold text-foreground">Table {order.table_number}</span>
        )}
        {order.customer_name && <span className="break-words">{order.customer_name}</span>}
        {order.special_instructions && (
          <span className="inline-flex items-center gap-1 text-yellow-700 dark:text-yellow-300" title="Has special instructions">
            <StickyNote className="h-3 w-3" /> Instructions
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1 mb-2">
        <StatusBadge kind="orderType" value={order.order_type} />
        {order.priority && (
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${PRIORITY_STYLE[order.priority] ?? PRIORITY_STYLE.normal}`}>
            {order.priority}
          </span>
        )}
        {order.payment_status && (
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px]">
            <IndianRupee className="h-3 w-3" /> {order.payment_status}
          </span>
        )}
        {order.otp_verified !== undefined && (
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] ${order.otp_verified ? "bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300" : "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300"}`}>
            {order.otp_verified ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
            OTP {order.otp_verified ? "OK" : "Pending"}
          </span>
        )}
      </div>

      {/* Items — readable, no clipping */}
      <ul className="space-y-0.5 text-sm mb-2">
        {order.items.map((it) => (
          <li key={it.id} className="min-w-0">
            <div className="flex gap-1.5">
              <span className="font-semibold shrink-0">{it.quantity}×</span>
              <span className="break-words min-w-0">{it.name}</span>
            </div>
            {it.addons && it.addons.length > 0 && (
              <div className="pl-6 text-xs text-muted-foreground break-words">+ {it.addons.join(", ")}</div>
            )}
            {it.notes && <div className="pl-6 text-xs text-muted-foreground italic break-words">{it.notes}</div>}
          </li>
        ))}
      </ul>

      {order.special_instructions && (
        <div className="text-xs bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/30 rounded p-2 mb-2 break-words">
          <span className="font-medium">Note:</span> {order.special_instructions}
        </div>
      )}

      {order.kitchen_note && (
        <div className="text-xs bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 rounded p-2 mb-2 break-words">
          <span className="font-medium">Kitchen:</span> {order.kitchen_note}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 flex-wrap" onClick={(e) => e.stopPropagation()}>
        <Popover>
          <PopoverTrigger asChild>
            <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" disabled={priorityMut.isPending}>
              <Flag className="h-3 w-3 mr-1" /> Priority
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-40 p-2" onClick={(e) => e.stopPropagation()}>
            {(["low", "normal", "high", "urgent"] as KdsPriority[]).map((p) => (
              <Button
                key={p} size="sm" variant={order.priority === p ? "hero" : "ghost"}
                className="w-full justify-start capitalize"
                onClick={() => setPriority(p)}
              >
                {p}
              </Button>
            ))}
          </PopoverContent>
        </Popover>

        <Popover open={noteOpen} onOpenChange={setNoteOpen}>
          <PopoverTrigger asChild>
            <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" disabled={noteMut.isPending}>
              <StickyNote className="h-3 w-3 mr-1" /> Note
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-2 space-y-2" onClick={(e) => e.stopPropagation()}>
            <Textarea rows={3} value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Kitchen instructions…" />
            <Button size="sm" variant="hero" className="w-full" disabled={noteMut.isPending} onClick={async () => {
              try { await noteMut.mutateAsync({ id: order.id, note: noteDraft }); notify.success("Note saved"); setNoteOpen(false); }
              catch (e) { notify.error("Failed", e as Error); }
            }}>Save note</Button>
          </PopoverContent>
        </Popover>
      </div>
    </Card>
  );
}
