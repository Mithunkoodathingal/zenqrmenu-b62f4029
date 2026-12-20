import { cn } from "@live/lib/utils";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";

interface Props {
  deltaPercent: number;
  /** If true, positive delta shows red (e.g. refunds, cancellations). */
  invert?: boolean;
  className?: string;
}

export function TrendBadge({ deltaPercent, invert, className }: Props) {
  const isZero = Math.abs(deltaPercent) < 0.05;
  const up = deltaPercent > 0;
  const good = isZero ? null : invert ? !up : up;
  const color = isZero
    ? "text-muted-foreground bg-muted"
    : good
      ? "text-green-700 bg-green-500/10 dark:text-green-400"
      : "text-red-700 bg-red-500/10 dark:text-red-400";
  const Icon = isZero ? Minus : up ? TrendingUp : TrendingDown;
  return (
    <span className={cn(
      "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium",
      color, className,
    )}>
      <Icon className="h-3 w-3" />
      {isZero ? "0%" : `${up ? "+" : ""}${deltaPercent.toFixed(1)}%`}
    </span>
  );
}
