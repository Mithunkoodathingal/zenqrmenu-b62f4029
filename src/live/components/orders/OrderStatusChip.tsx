import { cn } from "@live/lib/utils";

export type OrderStatus =
  | "pending" | "confirmed" | "preparing" | "ready"
  | "picked_up" | "out_for_delivery" | "completed" | "cancelled";

const META: Record<OrderStatus, { label: string; cls: string }> = {
  pending:          { label: "Pending",          cls: "bg-gray-100 text-gray-700 dark:bg-gray-500/20 dark:text-gray-300" },
  confirmed:        { label: "Confirmed",        cls: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300" },
  preparing:        { label: "Preparing",        cls: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300" },
  ready:            { label: "Ready",            cls: "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300" },
  picked_up:        { label: "Picked Up",        cls: "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300" },
  out_for_delivery: { label: "Out for Delivery", cls: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300" },
  completed:        { label: "Completed",        cls: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300" },
  cancelled:        { label: "Cancelled",        cls: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300" },
};

export function OrderStatusChip({ status, className }: { status: OrderStatus; className?: string }) {
  const m = META[status] ?? META.pending;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium", m.cls, className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
      {m.label}
    </span>
  );
}
