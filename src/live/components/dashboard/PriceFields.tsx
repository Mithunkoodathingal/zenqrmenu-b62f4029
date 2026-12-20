import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { discountPercent, priceFromPercent } from "@live/lib/pricing";

interface Props {
  price: string;
  originalPrice: string;
  onChange: (v: { price: string; originalPrice: string }) => void;
  idPrefix: string;
}

/**
 * Original price + discount. The owner can type the discounted price or a
 * percent off; the other is calculated. Diners always pay `price`.
 */
export function PriceFields({ price, originalPrice, onChange, idPrefix }: Props) {
  const pct = discountPercent(originalPrice, price);
  const hasOriginal = Number(originalPrice) > 0;
  const invalid = hasOriginal && Number(price) > 0 && Number(price) >= Number(originalPrice);
  return (
    <div className="sm:col-span-2 grid gap-3 sm:grid-cols-3">
      <div>
        <Label htmlFor={`${idPrefix}-orig`}>Original price (₹)</Label>
        <Input id={`${idPrefix}-orig`} type="number" min="0" value={originalPrice} placeholder="Optional"
          onChange={(e) => onChange({ price, originalPrice: e.target.value })} className="mt-1" />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-pct`}>Discount %</Label>
        <Input id={`${idPrefix}-pct`} type="number" min="0" max="99" value={hasOriginal ? (pct || "") : ""} placeholder={hasOriginal ? "0" : "Set original first"}
          disabled={!hasOriginal}
          onChange={(e) => {
            const p = Number(e.target.value);
            onChange({ originalPrice, price: e.target.value === "" ? originalPrice : String(priceFromPercent(Number(originalPrice), p)) });
          }} className="mt-1" />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-price`}>{hasOriginal ? "Discounted price (₹) *" : "Price (₹) *"}</Label>
        <Input id={`${idPrefix}-price`} type="number" min="0" value={price} placeholder="e.g. 349"
          onChange={(e) => onChange({ originalPrice, price: e.target.value })} className="mt-1" />
      </div>
      <p className={`sm:col-span-3 text-xs ${invalid ? "text-destructive" : "text-muted-foreground"}`}>
        {invalid ? "The discounted price must be lower than the original price."
          : hasOriginal && pct > 0 ? `Diners see ₹${originalPrice} crossed out, pay ₹${price} (${pct}% off). Cart and checkout use ₹${price}.`
          : "Add an original price to show a discount on the menu."}
      </p>
    </div>
  );
}

/** True when the pair can be saved. */
export const pricesValid = (price: string, originalPrice: string) =>
  Number(price) > 0 && (!(Number(originalPrice) > 0) || Number(price) < Number(originalPrice));
