import { Bike, Clock, IndianRupee, Truck } from "lucide-react";
import { Card } from "@live/components/ui/card";
import type { DeliveryQuote } from "@live/lib/api/delivery";

interface Props {
  quote: DeliveryQuote | null;
  loading?: boolean;
  currencySymbol?: string;
}

export function DeliveryInfoCard({ quote, loading, currencySymbol = "₹" }: Props) {
  if (loading) return <Card className="p-4 text-sm text-muted-foreground animate-pulse">Fetching delivery info…</Card>;
  if (!quote) return null;
  return (
    <Card className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
      <Stat icon={<Truck className="h-4 w-4" />} label="Distance" value={`${quote.distance_km.toFixed(1)} km`} />
      <Stat icon={<Bike className="h-4 w-4" />} label="Delivery" value={`${currencySymbol}${quote.delivery_charge}`} />
      <Stat icon={<Clock className="h-4 w-4" />} label="ETA" value={`~${quote.estimated_prep_minutes + quote.estimated_delivery_minutes} min`} />
      <Stat icon={<IndianRupee className="h-4 w-4" />} label="Min order" value={`${currencySymbol}${quote.minimum_order_amount}`} />
    </Card>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">{icon} {label}</div>
      <div className="font-semibold mt-0.5">{value}</div>
    </div>
  );
}
