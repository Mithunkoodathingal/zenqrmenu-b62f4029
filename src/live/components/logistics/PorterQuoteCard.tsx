import { Loader2 } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { Card } from "@live/components/ui/card";
import type { Quote } from "@live/lib/api/logistics";
import { inr, QuoteKind } from "./shared";

/** Checkout delivery price breakdown. Customers see prices only — never wallet or credit details. */
export function PorterQuoteCard({ quote, loading, error, food, onRetry, onPickup }: { quote: Quote | null; loading: boolean; error: string | null; food: number; onRetry: () => void; onPickup: () => void }) {
  if (loading && !quote) return <Card className="flex items-center gap-2 p-4 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Checking delivery availability and price…</Card>;
  if (error) return <Card role="alert" className="space-y-2 border-destructive/50 p-4 text-sm"><p>{error}</p><div className="flex gap-2"><Button size="sm" variant="outline" onClick={onRetry}>Try again</Button><Button size="sm" onClick={onPickup}>Switch to pickup</Button></div></Card>;
  if (!quote) return null;
  if (!quote.deliverable) return <Card role="alert" className="space-y-2 border-destructive/50 p-4 text-sm"><p>{quote.reason}</p><Button size="sm" onClick={onPickup}>Switch to pickup</Button></Card>;
  const foodP = Math.round(food * 100);
  return (
    <Card className="space-y-2 p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Delivery by OrbitDine · Porter</h3><QuoteKind kind={quote.kind} /></div>
      <dl className="space-y-1">
        <Row k="Food" v={inr(foodP)} />
        <Row k={`Porter fare (${quote.distance_km} km, ${quote.vehicle})`} v={inr(quote.porter_fare)} />
        <Row k="OrbitDine fee" v={inr(quote.fee)} />
        {quote.promo && <Row k="Free delivery promotion" v={`−${inr(quote.porter_fare + quote.fee)}`} />}
        <Row k="Delivery charge" v={inr(quote.customer_charge)} strong />
        <Row k="Total (before tip)" v={inr(foodP + quote.customer_charge)} strong />
      </dl>
      {quote.kind === "estimated" && <p className="text-xs text-muted-foreground">Live Porter pricing is unavailable, so this is an estimate. You will never be charged more than this delivery charge.</p>}
      <p className="text-xs text-muted-foreground">Demo pricing — no real Porter booking is made.</p>
    </Card>
  );
}
const Row = ({ k, v, strong }: { k: string; v: string; strong?: boolean }) => <div className={`flex justify-between gap-2 ${strong ? "border-t pt-1 font-semibold" : ""}`}><dt className={strong ? "" : "text-muted-foreground"}>{k}</dt><dd className="tabular-nums">{v}</dd></div>;
