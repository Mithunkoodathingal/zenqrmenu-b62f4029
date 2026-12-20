import { ReactNode } from "react";
import { cn } from "@live/lib/utils";

interface Props {
  children: ReactNode;
  /** Grid template — defaults to responsive 2/3/4/5-col. */
  className?: string;
}

export function KPIGrid({ children, className }: Props) {
  return (
    <div className={cn(
      "grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
      className,
    )}>
      {children}
    </div>
  );
}
