// Universal availability banner — combines working hours + delivery capability.
// Drop onto any customer-facing page.
import { AlertTriangle, Ban, Bike, Clock, ShoppingBag } from "lucide-react";
import { cn } from "@live/lib/utils";
import { isRestaurantOpen, type WorkingHours, findNextOpen } from "@live/lib/workingHours";

export type AvailabilityStatus =
  | "open"
  | "closing_soon"
  | "closed"
  | "opens_later"
  | "outside_area"
  | "delivery_unavailable"
  | "pickup_only";

interface Props {
  hours?: WorkingHours | null;
  /** true when we know the customer is outside the delivery radius */
  outsideArea?: boolean;
  deliveryEnabled?: boolean;
  pickupEnabled?: boolean;
  className?: string;
}

function formatWhen(d?: Date) {
  if (!d) return "";
  const now = new Date();
  const same = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return same ? `today at ${time}` : `${d.toLocaleDateString([], { weekday: "long" })} at ${time}`;
}

export function computeAvailability(p: Props): { status: AvailabilityStatus; message: string } {
  const st = isRestaurantOpen(p.hours ?? undefined);
  if (!st.open) {
    const next = findNextOpen(p.hours!, new Date());
    return { status: "opens_later", message: `Closed — Opens ${formatWhen(next) || "soon"}` };
  }
  // open: check minutes until close
  if (p.hours) {
    const key = ["sun","mon","tue","wed","thu","fri","sat"][new Date().getDay()] as keyof WorkingHours;
    const day = (p.hours as any)[key];
    if (day?.closes) {
      const [h, m] = day.closes.split(":").map(Number);
      const now = new Date();
      const close = new Date(now); close.setHours(h, m, 0, 0);
      const mins = (close.getTime() - now.getTime()) / 60000;
      if (mins > 0 && mins <= 30) return { status: "closing_soon", message: `Closing in ${Math.round(mins)} minutes` };
    }
  }
  if (p.outsideArea) return { status: "outside_area", message: "Outside delivery area" };
  if (p.deliveryEnabled === false && p.pickupEnabled) return { status: "pickup_only", message: "Pickup only — delivery unavailable" };
  if (p.deliveryEnabled === false && !p.pickupEnabled) return { status: "delivery_unavailable", message: "Delivery unavailable" };
  return { status: "open", message: "Open now" };
}

const STYLE: Record<AvailabilityStatus, { cls: string; icon: React.ComponentType<{ className?: string }>; dot: string }> = {
  open:                 { cls: "bg-green-50 text-green-800 border-green-200 dark:bg-green-500/10 dark:text-green-300 dark:border-green-500/30", icon: Clock, dot: "bg-green-500" },
  closing_soon:         { cls: "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/30", icon: Clock, dot: "bg-orange-500" },
  closed:               { cls: "bg-red-50 text-red-800 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/30", icon: Ban, dot: "bg-red-500" },
  opens_later:          { cls: "bg-red-50 text-red-800 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/30", icon: Clock, dot: "bg-red-500" },
  outside_area:         { cls: "bg-red-50 text-red-800 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/30", icon: AlertTriangle, dot: "bg-red-500" },
  delivery_unavailable: { cls: "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/30", icon: Bike, dot: "bg-orange-500" },
  pickup_only:          { cls: "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/30", icon: ShoppingBag, dot: "bg-orange-500" },
};

export function RestaurantAvailabilityBanner(props: Props) {
  const { status, message } = computeAvailability(props);
  if (status === "open") {
    return (
      <div className={cn("inline-flex items-center gap-1.5 text-xs font-medium text-green-700 dark:text-green-400", props.className)}>
        <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" /> {message}
      </div>
    );
  }
  const s = STYLE[status];
  const Icon = s.icon;
  return (
    <div className={cn("flex items-center gap-2 rounded-lg border px-3 py-2 text-sm", s.cls, props.className)}>
      <span className={cn("h-2 w-2 rounded-full shrink-0", s.dot)} />
      <Icon className="h-4 w-4 shrink-0" />
      <span className="font-medium">{message}</span>
    </div>
  );
}
