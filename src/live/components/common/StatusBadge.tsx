import { cn } from "@live/lib/utils";

export type PaymentStatus =
  | "created" | "pending" | "authorized" | "paid" | "failed"
  | "cancelled" | "refunded" | "partially_refunded";
export type RefundStatus =
  | "pending" | "processing" | "processed" | "failed" | "cancelled";
export type OrderStatus =
  | "pending" | "confirmed" | "preparing" | "ready" | "completed" | "cancelled";
export type OrderType = "dinein" | "pickup" | "delivery";

type Tone = "neutral" | "warn" | "info" | "success" | "danger" | "pickup" | "delivery" | "dinein";

const toneClass: Record<Tone, string> = {
  neutral: "bg-muted text-foreground",
  warn: "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300",
  info: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300",
  success: "bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300",
  danger: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",
  pickup: "bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300",
  delivery: "bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300",
  dinein: "bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300",
};

const paymentTone: Record<PaymentStatus, Tone> = {
  created: "neutral", pending: "warn", authorized: "info",
  paid: "success", failed: "danger", cancelled: "neutral",
  refunded: "info", partially_refunded: "info",
};
const refundTone: Record<RefundStatus, Tone> = {
  pending: "warn", processing: "info", processed: "success",
  failed: "danger", cancelled: "neutral",
};
const orderTone: Record<OrderStatus, Tone> = {
  pending: "warn", confirmed: "info", preparing: "info",
  ready: "success", completed: "success", cancelled: "neutral",
};
const orderTypeTone: Record<OrderType, Tone> = {
  dinein: "dinein", pickup: "pickup", delivery: "delivery",
};

function label(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

interface Props {
  kind: "payment" | "refund" | "order" | "orderType";
  value: string;
  className?: string;
}

export function StatusBadge({ kind, value, className }: Props) {
  const v = value?.toLowerCase() as any;
  const tone: Tone =
    kind === "payment" ? paymentTone[v as PaymentStatus] ?? "neutral"
    : kind === "refund" ? refundTone[v as RefundStatus] ?? "neutral"
    : kind === "order" ? orderTone[v as OrderStatus] ?? "neutral"
    : orderTypeTone[v as OrderType] ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        toneClass[tone],
        className
      )}
    >
      {label(value ?? "unknown")}
    </span>
  );
}
