import { Check, CircleDot, Clock } from "lucide-react";
import { cn } from "@live/lib/utils";
import type { OrderStatus } from "./OrderStatusChip";

export interface TimelineEvent {
  status: OrderStatus | "payment" | "otp" | "receipt";
  label: string;
  at?: string; // ISO
  note?: string;
}

interface Props {
  events: TimelineEvent[];
  className?: string;
}

export function OrderTimeline({ events, className }: Props) {
  return (
    <ol className={cn("relative border-l-2 border-muted ml-3 space-y-4", className)}>
      {events.map((e, i) => {
        const done = !!e.at;
        return (
          <li key={i} className="pl-4 relative">
            <span className={cn(
              "absolute -left-[9px] top-0 h-4 w-4 rounded-full flex items-center justify-center",
              done ? "bg-primary text-primary-foreground" : "bg-background border-2 border-muted text-muted-foreground"
            )}>
              {done ? <Check className="h-2.5 w-2.5" /> : <CircleDot className="h-2.5 w-2.5" />}
            </span>
            <div className={cn("text-sm font-medium", !done && "text-muted-foreground")}>{e.label}</div>
            {e.at && (
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {new Date(e.at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
              </div>
            )}
            {e.note && <div className="text-xs text-muted-foreground mt-0.5">{e.note}</div>}
          </li>
        );
      })}
    </ol>
  );
}
