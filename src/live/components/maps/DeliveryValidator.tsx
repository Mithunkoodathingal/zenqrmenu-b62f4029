import { CheckCircle2, XCircle, Loader2, Bike, Timer } from "lucide-react";
import { cn } from "@live/lib/utils";
import { distanceKm } from "@live/lib/geocoding";

interface Props {
  restaurant: { latitude: number; longitude: number };
  customer: { latitude: number; longitude: number } | null;
  maxKm: number;
  freeKm: number;
  chargePerExtraKm: number;
  currencySymbol?: string;
  averagePrepMinutes?: number;
  loading?: boolean;
  minimumOrder?: number;
  subtotal?: number;
}

/** Client-side validator — instant UX. The backend `deliveryApi.quote()` is
 * the source of truth at checkout. */
export function DeliveryValidator({
  restaurant, customer, maxKm, freeKm, chargePerExtraKm,
  currencySymbol = "₹", averagePrepMinutes = 20, loading,
  minimumOrder, subtotal,
}: Props) {
  if (loading) {
    return (
      <div className="rounded-lg border p-4 flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Calculating delivery…
      </div>
    );
  }
  if (!customer) return null;

  const dist = distanceKm(
    { lat: restaurant.latitude, lng: restaurant.longitude },
    { lat: customer.latitude, lng: customer.longitude }
  );
  const inside = dist <= maxKm;
  const extra = Math.max(0, dist - freeKm);
  const charge = inside ? Math.round(extra * chargePerExtraKm) : 0;
  const freeRemaining = Math.max(0, freeKm - dist);
  const belowMin = minimumOrder != null && subtotal != null && subtotal < minimumOrder;

  return (
    <div className={cn(
      "rounded-lg border p-4 space-y-3",
      inside ? "bg-green-50/60 dark:bg-green-500/5 border-green-200 dark:border-green-500/30"
             : "bg-red-50/60 dark:bg-red-500/5 border-red-200 dark:border-red-500/30"
    )}>
      <div className="flex items-center gap-2 font-medium">
        {inside ? (
          <><CheckCircle2 className="h-5 w-5 text-green-600" /> Inside Delivery Area</>
        ) : (
          <><XCircle className="h-5 w-5 text-red-600" /> Outside Delivery Area</>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
        <div>
          <div className="text-muted-foreground text-xs">Distance</div>
          <div className="font-semibold">{dist.toFixed(1)} km</div>
        </div>
        <div>
          <div className="text-muted-foreground text-xs">Delivery charge</div>
          <div className="font-semibold">{inside ? `${currencySymbol}${charge}` : "—"}</div>
        </div>
        <div>
          <div className="text-muted-foreground text-xs flex items-center gap-1">
            <Timer className="h-3 w-3" /> ETA
          </div>
          <div className="font-semibold">~{averagePrepMinutes + Math.round(dist * 3)} min</div>
        </div>
        {inside && freeRemaining > 0 && (
          <div className="col-span-2 sm:col-span-3 text-xs text-green-700 dark:text-green-400 flex items-center gap-1">
            <Bike className="h-3.5 w-3.5" /> {freeRemaining.toFixed(1)} km more within free delivery zone
          </div>
        )}
      </div>
      {!inside && (
        <p className="text-xs text-red-700 dark:text-red-400">
          Restaurant does not deliver to this location.
        </p>
      )}
      {inside && belowMin && (
        <p className="text-xs text-red-700 dark:text-red-400">
          Minimum order for delivery is {currencySymbol}{minimumOrder}. Add {currencySymbol}
          {(minimumOrder! - subtotal!).toFixed(0)} more to place an order.
        </p>
      )}
    </div>
  );
}
