import { cn } from "@live/lib/utils";
import type { OrderStatus } from "./OrderStatusChip";
import type { OrderType } from "@live/components/common/OrderType";

const FLOW: Record<OrderType, OrderStatus[]> = {
  dinein:   ["pending", "confirmed", "preparing", "ready", "completed"],
  pickup:   ["pending", "confirmed", "preparing", "ready", "picked_up", "completed"],
  delivery: ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "completed"],
};

const LABEL: Record<OrderStatus, string> = {
  pending: "Placed", confirmed: "Confirmed", preparing: "Preparing",
  ready: "Ready", picked_up: "Picked Up", out_for_delivery: "On the way",
  completed: "Delivered", cancelled: "Cancelled",
};

interface Props { type: OrderType; status: OrderStatus; className?: string }

export function OrderProgress({ type, status, className }: Props) {
  const steps = FLOW[type];
  const idx = Math.max(0, steps.indexOf(status));
  const pct = status === "cancelled" ? 0 : ((idx + 1) / steps.length) * 100;
  return (
    <div className={cn("space-y-2", className)}>
      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
        <div className={cn(
          "h-full transition-all",
          status === "cancelled" ? "bg-red-500" : "bg-primary"
        )} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground">
        {steps.map((s, i) => (
          <span key={s} className={cn("truncate", i <= idx && "text-foreground font-medium")}>
            {LABEL[s]}
          </span>
        ))}
      </div>
    </div>
  );
}
