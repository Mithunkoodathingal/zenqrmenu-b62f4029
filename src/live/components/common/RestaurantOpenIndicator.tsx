import { AlertCircle, Clock } from "lucide-react";
import { cn } from "@live/lib/utils";
import { isRestaurantOpen, type WorkingHours } from "@live/lib/workingHours";

interface Props {
  hours: WorkingHours | null | undefined;
  className?: string;
  variant?: "banner" | "inline";
}

const REASON_LABEL: Record<string, string> = {
  holiday: "Closed today — Holiday",
  closed_today: "Closed today",
  before_open: "Not open yet",
  after_close: "Closed for the day",
};

function formatWhen(d?: Date) {
  if (!d) return "";
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return sameDay ? `today at ${time}` : `${d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })} at ${time}`;
}

export function RestaurantOpenIndicator({ hours, className, variant = "banner" }: Props) {
  const status = isRestaurantOpen(hours ?? undefined);
  if (status.open) {
    return variant === "banner" ? null : (
      <span className={cn("inline-flex items-center gap-1 text-xs text-green-600", className)}>
        <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" /> Open now
      </span>
    );
  }
  const reason = REASON_LABEL[status.reason ?? ""] ?? "Currently closed";
  const next = formatWhen(status.nextOpen);
  if (variant === "inline") {
    return (
      <span className={cn("inline-flex items-center gap-1 text-xs text-red-600", className)}>
        <span className="h-2 w-2 rounded-full bg-red-500" /> {reason}
      </span>
    );
  }
  return (
    <div className={cn(
      "flex items-start gap-2 rounded-lg border border-red-200 bg-red-50/60 p-3 text-sm dark:bg-red-500/5 dark:border-red-500/30",
      className
    )}>
      <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
      <div>
        <div className="font-medium text-red-700 dark:text-red-400">{reason}</div>
        {next && (
          <div className="text-xs text-red-600/80 dark:text-red-300/80 flex items-center gap-1 mt-0.5">
            <Clock className="h-3 w-3" /> Opens {next}
          </div>
        )}
      </div>
    </div>
  );
}
