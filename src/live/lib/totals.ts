// ============================================================================
// SHARED TOTALS / TAX / DELIVERY-FEE / MONEY UTILITIES
// ----------------------------------------------------------------------------
// The single place cart, checkout, order summaries, receipts, refunds, KDS
// and analytics may derive money numbers from. Components must NOT compute
// tax / fees / totals inline.
// ============================================================================
import type { CurrencyCode, OrderTotals } from "./contracts/apiContracts";

export interface LineInput {
  price: number;
  quantity: number;
  addons?: { price: number }[];
}

export interface TotalsInput {
  items: LineInput[];
  taxPercent?: number;
  discount?: number;
  couponDiscount?: number;
  packing?: number;
  delivery?: number;
  tip?: number;
}

/** Sum of item price*qty + addons. */
export function computeSubtotal(items: LineInput[]): number {
  return items.reduce((sum, i) => {
    const addons = (i.addons ?? []).reduce((a, x) => a + x.price, 0);
    return sum + (i.price + addons) * i.quantity;
  }, 0);
}

/** Tax is computed on (subtotal - discount). Never on gross. */
export function computeTax(taxableBase: number, taxPercent = 0): number {
  if (taxPercent <= 0) return 0;
  return round2((taxableBase * taxPercent) / 100);
}

/** Single deterministic totals pipeline. */
export function computeTotals(input: TotalsInput): OrderTotals {
  const subtotal = round2(computeSubtotal(input.items));
  const discount = round2((input.discount ?? 0) + (input.couponDiscount ?? 0));
  const taxable = Math.max(0, subtotal - discount);
  const tax = computeTax(taxable, input.taxPercent);
  const delivery = round2(input.delivery ?? 0);
  const packing = round2(input.packing ?? 0);
  const tip = round2(input.tip ?? 0);
  const grand_total = Math.max(0, round2(taxable + tax + delivery + packing + tip));
  return { subtotal, discount, tax, delivery, packing, tip, grand_total };
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Convert major units → gateway minor units (paise/cents). */
export function toMinorUnits(major: number): number {
  return Math.round(major * 100);
}

const CURRENCY_LOCALES: Record<CurrencyCode, string> = {
  INR: "en-IN", USD: "en-US", EUR: "de-DE", GBP: "en-GB", AED: "en-AE",
};

export function formatMoney(amount: number, currency: CurrencyCode = "INR"): string {
  try {
    return new Intl.NumberFormat(CURRENCY_LOCALES[currency] ?? "en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}
