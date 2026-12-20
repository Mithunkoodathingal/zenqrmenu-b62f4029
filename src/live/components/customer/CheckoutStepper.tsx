import { Check } from "lucide-react";
import { cn } from "@live/lib/utils";

interface Props {
  steps: string[];
  current: number;
  className?: string;
}

export function CheckoutStepper({ steps, current, className }: Props) {
  return (
    <ol className={cn("flex items-center w-full", className)}>
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s} className={cn("flex items-center", i < steps.length - 1 && "flex-1")}>
            <div className="flex items-center gap-2 shrink-0">
              <span className={cn(
                "h-7 w-7 rounded-full flex items-center justify-center text-xs font-medium border-2 transition-colors",
                done && "bg-primary border-primary text-primary-foreground",
                active && "border-primary text-primary bg-background",
                !done && !active && "border-muted text-muted-foreground"
              )}>
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span className={cn(
                "text-xs font-medium hidden sm:inline",
                active ? "text-foreground" : "text-muted-foreground"
              )}>{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={cn("h-0.5 flex-1 mx-2", done ? "bg-primary" : "bg-muted")} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
