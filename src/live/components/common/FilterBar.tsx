import { ReactNode } from "react";
import { cn } from "@live/lib/utils";

/** Slot container for filters — pairs with SearchBar and DateRangePicker. */
export function FilterBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {children}
    </div>
  );
}
