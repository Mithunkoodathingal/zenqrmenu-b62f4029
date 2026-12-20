import { priceDisplay } from "@live/lib/pricing";
import { cn } from "@live/lib/utils";

/** Selling price, with the original price struck through and % off when discounted. */
export function PriceTag({ price, originalPrice, symbol = "₹", className }: { price: number; originalPrice?: number | null; symbol?: string; className?: string }) {
  const d = priceDisplay({ price, original_price: originalPrice });
  return (
    <span className={cn("inline-flex items-baseline gap-1.5 flex-wrap", className)}>
      <span className="font-bold text-sm">{symbol}{d.now}</span>
      {d.was && <span className="text-xs text-muted-foreground line-through">{symbol}{d.was}</span>}
      {d.percent > 0 && <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">{d.percent}% OFF</span>}
    </span>
  );
}
