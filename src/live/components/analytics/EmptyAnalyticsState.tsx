import { BarChart3 } from "lucide-react";
import { cn } from "@live/lib/utils";

interface Props {
  label?: string;
  height?: number;
  className?: string;
}

export function EmptyAnalyticsState({ label = "No data yet", height, className }: Props) {
  return (
    <div
      className={cn("flex flex-col items-center justify-center gap-2 rounded-md border border-dashed text-muted-foreground", className)}
      style={height ? { minHeight: height } : undefined}
    >
      <BarChart3 className="h-6 w-6 opacity-50" />
      <p className="text-xs">{label}</p>
    </div>
  );
}
