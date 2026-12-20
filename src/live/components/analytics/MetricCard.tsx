import { ReactNode } from "react";
import { Card } from "@live/components/ui/card";
import { Skeleton } from "@live/components/ui/skeleton";
import { cn } from "@live/lib/utils";
import { LucideIcon } from "lucide-react";
import { TrendBadge } from "./TrendBadge";
import { Sparkline } from "./Sparkline";

export interface MetricCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  /** Percent change vs previous period. Positive = up. */
  deltaPercent?: number;
  /** If true, "up" is treated as bad (e.g. refunds). */
  invertTrend?: boolean;
  sparkline?: number[];
  loading?: boolean;
  empty?: boolean;
  className?: string;
}

export function MetricCard({
  label, value, hint, icon: Icon,
  deltaPercent, invertTrend, sparkline,
  loading, empty, className,
}: MetricCardProps) {
  return (
    <Card className={cn("p-4 shadow-card", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">{label}</div>
          <div className="mt-1 text-2xl font-bold font-heading truncate">
            {loading ? <Skeleton className="h-7 w-24" /> : empty ? <span className="text-muted-foreground">—</span> : value}
          </div>
          {hint && !loading && <div className="text-[11px] text-muted-foreground mt-0.5">{hint}</div>}
          {typeof deltaPercent === "number" && !loading && !empty && (
            <div className="mt-1.5">
              <TrendBadge deltaPercent={deltaPercent} invert={invertTrend} />
            </div>
          )}
        </div>
        {Icon && (
          <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      {sparkline && sparkline.length > 1 && !loading && !empty && (
        <div className="mt-2 -mx-1">
          <Sparkline values={sparkline} height={28} />
        </div>
      )}
    </Card>
  );
}
