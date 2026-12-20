import { ReactNode } from "react";
import { Card } from "@live/components/ui/card";
import { cn } from "@live/lib/utils";
import { LucideIcon, TrendingDown, TrendingUp } from "lucide-react";

interface Props {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  trend?: { value: number; positive?: boolean };
  className?: string;
  loading?: boolean;
}

export function StatCard({ label, value, hint, icon: Icon, trend, className, loading }: Props) {
  return (
    <Card className={cn("p-4 shadow-card", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
          <div className="mt-1 text-2xl font-bold font-heading truncate">
            {loading ? <span className="inline-block h-6 w-16 rounded bg-muted animate-pulse" /> : value}
          </div>
          {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
        </div>
        {Icon && (
          <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      {trend && (
        <div className={cn(
          "mt-2 inline-flex items-center gap-1 text-xs font-medium",
          trend.positive ? "text-green-600" : "text-red-600"
        )}>
          {trend.positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {Math.abs(trend.value).toFixed(1)}%
        </div>
      )}
    </Card>
  );
}

// Alias exported for consumers that prefer the "MetricCard" name.
export const MetricCard = StatCard;
