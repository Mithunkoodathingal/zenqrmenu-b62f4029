import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { Calendar } from "@live/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@live/components/ui/popover";
import { cn } from "@live/lib/utils";

export interface DateRange {
  from?: Date;
  to?: Date;
}

interface Props {
  value: DateRange;
  onChange: (v: DateRange) => void;
  className?: string;
}

export function DateRangePicker({ value, onChange, className }: Props) {
  const [open, setOpen] = useState(false);
  const label = value.from
    ? value.to
      ? `${format(value.from, "MMM d")} – ${format(value.to, "MMM d")}`
      : format(value.from, "MMM d, yyyy")
    : "Date range";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn("justify-start text-left font-normal", !value.from && "text-muted-foreground", className)}
        >
          <CalendarIcon className="h-4 w-4 mr-2" />
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          selected={{ from: value.from, to: value.to } as any}
          onSelect={(range: any) => onChange({ from: range?.from, to: range?.to })}
          numberOfMonths={2}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}
