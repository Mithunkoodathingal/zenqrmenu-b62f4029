// Universal OrderCard — used in Dashboard OrdersManager and customer order
// history. Visually separates Dine-in / Pickup / Delivery via left border.
import { Card } from "@live/components/ui/card";
import { Badge } from "@live/components/ui/badge";
import { Clock, MapPin, Phone, User } from "lucide-react";
import { cn } from "@live/lib/utils";
import { OrderTypeBadge, ORDER_TYPE_META, type OrderType } from "@live/components/common/OrderType";
import { OrderStatusChip, type OrderStatus } from "./OrderStatusChip";
import { OrderProgress } from "./OrderProgress";
import { StatusBadge } from "@live/components/common/StatusBadge";

export interface OrderCardData {
  id: string | number;
  code?: string;
  type: OrderType;
  status: OrderStatus;
  createdAt: string;
  customerName?: string;
  customerPhone?: string;
  tableName?: string;
  address?: string;
  etaMinutes?: number;
  totalAmount: number;
  currencySymbol?: string;
  paymentStatus?: "pending" | "paid" | "failed" | "refunded";
  otpVerified?: boolean | null;
  priority?: "normal" | "high" | "urgent";
  itemsCount?: number;
}

interface Props {
  order: OrderCardData;
  onClick?: () => void;
  className?: string;
}

const BORDER: Record<OrderType, string> = {
  dinein:   "border-l-teal-500",
  pickup:   "border-l-purple-500",
  delivery: "border-l-orange-500",
};

const PRIORITY: Record<NonNullable<OrderCardData["priority"]>, string> = {
  normal: "",
  high: "ring-1 ring-amber-400",
  urgent: "ring-2 ring-red-500",
};

export function OrderCard({ order, onClick, className }: Props) {
  const sym = order.currencySymbol ?? "₹";
  return (
    <Card
      onClick={onClick}
      className={cn(
        "p-4 border-l-4 transition-shadow",
        BORDER[order.type],
        onClick && "cursor-pointer hover:shadow-md",
        order.priority && PRIORITY[order.priority],
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <OrderTypeBadge type={order.type} />
            <span className="font-semibold text-sm">#{order.code ?? order.id}</span>
            {order.priority && order.priority !== "normal" && (
              <Badge variant="outline" className="text-[10px] uppercase">{order.priority}</Badge>
            )}
          </div>
          <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            {order.etaMinutes != null && <span>• ETA {order.etaMinutes} min</span>}
          </div>
        </div>
        <OrderStatusChip status={order.status} />
      </div>

      <div className="space-y-1 text-xs text-muted-foreground">
        {order.customerName && (
          <div className="flex items-center gap-1"><User className="h-3 w-3" /> {order.customerName}</div>
        )}
        {order.customerPhone && (
          <div className="flex items-center gap-1"><Phone className="h-3 w-3" /> {order.customerPhone}</div>
        )}
        {order.tableName && (
          <div className="flex items-center gap-1">
            <span className="h-3 w-3 inline-flex items-center justify-center">🍽</span>
            {order.tableName}
          </div>
        )}
        {order.address && (
          <div className="flex items-start gap-1"><MapPin className="h-3 w-3 mt-0.5 shrink-0" /> <span className="line-clamp-2">{order.address}</span></div>
        )}
      </div>

      <div className="mt-3">
        <OrderProgress type={order.type} status={order.status} />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          {order.paymentStatus && (
            <StatusBadge kind="payment" value={order.paymentStatus} />
          )}
          {order.otpVerified != null && (
            <Badge variant={order.otpVerified ? "default" : "outline"} className="text-[10px]">
              OTP {order.otpVerified ? "✓" : "…"}
            </Badge>
          )}
        </div>
        <div className="text-sm font-semibold">
          {sym}{order.totalAmount}
          {order.itemsCount != null && (
            <span className="text-xs text-muted-foreground font-normal ml-1">· {order.itemsCount} items</span>
          )}
        </div>
      </div>
    </Card>
  );
}
