import { Link, useLocation } from "@live/router-compat";
import { useQuery } from "@tanstack/react-query";
import { Copy, Lock, Sparkles, Tag } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { customerSession, isNotAvailable, plannedApi, type PublicOffer } from "@live/lib/api/planned";
import { notify } from "@live/lib/notify";

const label = (o: PublicOffer) =>
  o.discount_type === "percent" ? `${o.value}% off` : o.discount_type === "fixed" ? `₹${o.value} off` : "Buy 1 get 1";

/**
 * Offers the restaurant chose to show on its menu. Member-only and personal
 * offers only appear for signed-in diners; guests see how many are locked.
 */
export function MenuOffers({ restaurantId }: { restaurantId?: number }) {
  const location = useLocation();
  const signedIn = !!customerSession.get()?.access;
  const q = useQuery({
    queryKey: ["menu-offers", restaurantId, signedIn],
    queryFn: () => plannedApi.publicOffers(restaurantId!),
    enabled: !!restaurantId, retry: false, staleTime: 60_000,
  });
  if (!restaurantId || isNotAvailable(q.error) || !q.data) return null;
  const { offers, locked_count } = q.data;
  if (!offers.length && !locked_count) return null;
  const copy = async (code: string) => {
    try { await navigator.clipboard.writeText(code); } catch { /* clipboard blocked — code is still visible */ }
    notify.success(`Code ${code} copied`, "Enter it in your basket at checkout.");
  };
  return (
    <section className="max-w-lg mx-auto px-4 pt-3" aria-label="Offers">
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 space-y-2">
        <p className="text-sm font-semibold flex items-center gap-1.5"><Tag className="h-4 w-4 text-primary" /> Offers</p>
        {offers.map((o) => (
          <div key={o.code} className="flex items-center justify-between gap-2 text-sm">
            <div className="min-w-0">
              <p className="font-medium">{label(o)}{o.minimum_order_amount ? ` · min ₹${o.minimum_order_amount}` : ""}
                {o.personal && <span className="ml-1.5 inline-flex items-center gap-0.5 text-xs text-primary"><Sparkles className="h-3 w-3" />Just for you</span>}</p>
              {o.description && <p className="text-xs text-muted-foreground truncate">{o.description}</p>}
            </div>
            <Button size="sm" variant="outline" className="font-mono shrink-0" onClick={() => copy(o.code)}><Copy className="h-3 w-3 mr-1" />{o.code}</Button>
          </div>
        ))}
        {locked_count > 0 && (
          <Link to={`/account/login?next=${encodeURIComponent(location.pathname + location.search)}`} className="flex items-center gap-1.5 text-sm text-primary font-medium hover:underline">
            <Lock className="h-3.5 w-3.5" /> Sign in to unlock {locked_count} member offer{locked_count > 1 ? "s" : ""}
          </Link>
        )}
        {!signedIn && offers.length > 0 && <p className="text-xs text-muted-foreground">Sign in to use a code.</p>}
      </div>
    </section>
  );
}
