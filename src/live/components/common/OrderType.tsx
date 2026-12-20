import { Bike, ShoppingBag, Utensils, LucideIcon } from "lucide-react";
import { cn } from "@live/lib/utils";
import { Card } from "@live/components/ui/card";

export type OrderType = "dinein" | "pickup" | "delivery";

export const ORDER_TYPE_META: Record<OrderType, { label: string; icon: LucideIcon; color: string; badgeClass: string }> = {
  dinein:   { label: "Dine-in",  icon: Utensils,    color: "teal",   badgeClass: "bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300" },
  pickup:   { label: "Pickup",   icon: ShoppingBag, color: "purple", badgeClass: "bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300" },
  delivery: { label: "Delivery", icon: Bike,        color: "orange", badgeClass: "bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300" },
};

export function OrderTypeIcon({ type, className }: { type: OrderType; className?: string }) {
  const Icon = ORDER_TYPE_META[type].icon;
  return <Icon className={className} />;
}

export function OrderTypeBadge({ type, className }: { type: OrderType; className?: string }) {
  const m = ORDER_TYPE_META[type];
  const Icon = m.icon;
  return (
    <span className={cn(
      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
      m.badgeClass, className,
    )}>
      <Icon className="h-3 w-3" /> {m.label}
    </span>
  );
}

interface SelectorProps {
  value: OrderType;
  onChange: (t: OrderType) => void;
  available?: OrderType[];
  className?: string;
}

export function OrderTypeSelector({ value, onChange, available = ["dinein", "pickup", "delivery"], className }: SelectorProps) {
  return (
    <div className={cn("grid gap-2", available.length === 3 ? "grid-cols-3" : "grid-cols-2", className)}>
      {available.map((t) => {
        const m = ORDER_TYPE_META[t];
        const Icon = m.icon;
        const active = value === t;
        return (
          <Card
            key={t}
            onClick={() => onChange(t)}
            className={cn(
              "cursor-pointer p-3 text-center transition-all border-2",
              active ? "border-primary bg-primary/5" : "border-transparent hover:border-muted"
            )}
          >
            <Icon className={cn("h-5 w-5 mx-auto mb-1", active ? "text-primary" : "text-muted-foreground")} />
            <div className={cn("text-xs font-medium", active ? "text-foreground" : "text-muted-foreground")}>
              {m.label}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
