import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Utensils, ShoppingBag, Bike, ShieldCheck, ShieldAlert, IndianRupee } from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { KdsOrder } from "@/lib/api/kds";

function minutesSince(iso: string) {
  return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
}

const typeIcon = { dinein: Utensils, pickup: ShoppingBag, delivery: Bike };

interface Props {
  order: KdsOrder;
  onDragStart?: (id: KdsOrder["id"]) => void;
  onClick?: () => void;
}

export function KitchenOrderCard({ order, onDragStart, onClick }: Props) {
  const Icon = typeIcon[order.order_type] || Utensils;
  const age = minutesSince(order.created_at);
  const priorityBorder =
    order.priority === "urgent" ? "border-red-500"
    : order.priority === "high" ? "border-orange-500"
    : "border-transparent";

  return (
    <Card
      draggable
      onDragStart={() => onDragStart?.(order.id)}
      onClick={onClick}
      className={`p-3 shadow-card cursor-grab active:cursor-grabbing border-l-4 ${priorityBorder}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <Icon className="h-4 w-4 shrink-0 text-primary" />
          <div className="font-semibold truncate">#{order.order_number}</div>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
          <Clock className="h-3 w-3" /> {age}m
        </div>
      </div>

      <div className="text-xs text-muted-foreground flex flex-wrap gap-x-2 gap-y-1 mb-2">
        {order.table_number && <span>Table {order.table_number}</span>}
        {order.customer_name && <span>· {order.customer_name}</span>}
      </div>

      <div className="flex flex-wrap items-center gap-1 mb-2">
        <StatusBadge kind="orderType" value={order.order_type} />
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
        {order.priority && order.priority !== "normal" && (
          <Badge variant="destructive" className="text-[10px] py-0">{order.priority.toUpperCase()}</Badge>
        )}
      </div>

      <ul className="space-y-0.5 text-sm mb-2">
        {order.items.map((it) => (
          <li key={it.id} className="flex justify-between">
            <span className="truncate">
              <span className="font-medium">{it.quantity}×</span> {it.name}
            </span>
            {it.notes && <span className="text-xs text-muted-foreground italic ml-2 truncate">{it.notes}</span>}
          </li>
        ))}
      </ul>

      {order.special_instructions && (
        <div className="text-xs bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/30 rounded p-2">
          <span className="font-medium">Note:</span> {order.special_instructions}
        </div>
      )}
    </Card>
  );
}
