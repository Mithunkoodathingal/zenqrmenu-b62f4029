import { DateRange, DateRangePicker } from "@live/components/common/DateRangePicker";
import { Button } from "@live/components/ui/button";
import { cn } from "@live/lib/utils";

export type QuickRange = "today" | "yesterday" | "7d" | "30d" | "90d" | "year" | "custom";

interface Props {
  quick: QuickRange;
  onQuickChange: (q: QuickRange) => void;
  range: DateRange;
  onRangeChange: (r: DateRange) => void;
  className?: string;
}

const OPTIONS: { key: QuickRange; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7d", label: "7D" },
  { key: "30d", label: "30D" },
  { key: "90d", label: "90D" },
  { key: "year", label: "1Y" },
];

/** Quick presets + custom date range. Emits a normalized DateRange. */
export function DateRangeSelector({ quick, onQuickChange, range, onRangeChange, className }: Props) {
  const pick = (q: QuickRange) => {
    onQuickChange(q);
    if (q === "custom") return;
    const to = new Date();
    const from = new Date();
    if (q === "today") from.setHours(0, 0, 0, 0);
    else if (q === "yesterday") { from.setDate(from.getDate() - 1); from.setHours(0, 0, 0, 0); to.setDate(to.getDate() - 1); to.setHours(23, 59, 59, 999); }
    else if (q === "7d") from.setDate(from.getDate() - 6);
    else if (q === "30d") from.setDate(from.getDate() - 29);
    else if (q === "90d") from.setDate(from.getDate() - 89);
    else if (q === "year") from.setDate(from.getDate() - 364);
    onRangeChange({ from, to });
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {OPTIONS.map((o) => (
        <Button
          key={o.key}
          size="sm"
          variant={quick === o.key ? "hero" : "outline"}
          onClick={() => pick(o.key)}
          className="text-xs px-3 h-8"
        >
          {o.label}
        </Button>
      ))}
      <DateRangePicker
        value={range}
        onChange={(r) => { onQuickChange("custom"); onRangeChange(r); }}
        className="h-8 text-xs"
      />
    </div>
  );
}
