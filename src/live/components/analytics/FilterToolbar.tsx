import { ReactNode } from "react";
import { cn } from "@live/lib/utils";

interface Props {
  children: ReactNode;
  className?: string;
}

/** Reusable toolbar for analytics/report filters. Wraps children with consistent spacing. */
export function FilterToolbar({ children, className }: Props) {
  return (
    <div className={cn(
      "flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3",
      className,
    )}>
      {children}
    </div>
  );
}
