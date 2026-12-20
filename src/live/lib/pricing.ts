// Menu item pricing — one place for original vs. selling price so the owner
// form, the public menu, the cart and checkout always agree.
//
// `price` is ALWAYS what the diner pays. `original_price` is the optional
// "was" price shown struck through. The discount percent is derived, never stored
// separately, so the three numbers cannot drift apart.

export interface PricedItem {
  price: number | string;
  original_price?: number | string | null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Whole-number percent off, or 0 when there is no real discount. */
export function discountPercent(original: number | string | null | undefined, price: number | string): number {
  const o = Number(original), p = Number(price);
  if (!Number.isFinite(o) || !Number.isFinite(p) || o <= 0 || p <= 0 || p >= o) return 0;
  return Math.round((1 - p / o) * 100);
}

/** Selling price after taking `percent` off the original price. */
export function priceFromPercent(original: number, percent: number): number {
  if (!(original > 0)) return 0;
  const pct = Math.min(Math.max(percent, 0), 100);
  return round2(original * (1 - pct / 100));
}

/** Normalises owner input. Drops an "original" that isn't higher than the price. */
export function normalizePricing(input: PricedItem): { price: number; original_price: number | null; discount_percent: number } {
  const price = round2(Number(input.price) || 0);
  const original = input.original_price === null || input.original_price === undefined || input.original_price === ""
    ? null : round2(Number(input.original_price));
  const valid = original !== null && Number.isFinite(original) && original > price && price > 0;
  return { price, original_price: valid ? original : null, discount_percent: valid ? discountPercent(original, price) : 0 };
}

/** Display helper for item cards: what to show struck through and the badge. */
export function priceDisplay(item: PricedItem) {
  const n = normalizePricing(item);
  return { now: n.price, was: n.original_price, percent: n.discount_percent, saving: n.original_price ? round2(n.original_price - n.price) : 0 };
}

/** Unit price charged for one cart line: selling price plus chosen add-ons. */
export function lineUnitPrice(item: PricedItem, addons: { price: number | string }[] = []): number {
  return round2(normalizePricing(item).price + addons.reduce((s, a) => s + (Number(a.price) || 0), 0));
}
