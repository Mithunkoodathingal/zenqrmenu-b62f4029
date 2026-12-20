import { Loader2 } from "lucide-react";
import { cn } from "@live/lib/utils";

export function LoadingOverlay({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn(
      "absolute inset-0 z-40 flex flex-col items-center justify-center gap-2 bg-background/70 backdrop-blur-sm",
      className,
    )}>
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      {label && <p className="text-sm text-muted-foreground">{label}</p>}
    </div>
  );
}
