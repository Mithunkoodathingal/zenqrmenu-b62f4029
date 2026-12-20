import { parseCuisines } from "@live/lib/restaurantApi";
import { Link } from "@live/router-compat";
import { Bike, Clock, Heart, MapPin, ShoppingBag, Star, Sparkles } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Utensils } from "lucide-react";
import { Badge } from "@live/components/ui/badge";
import { cn } from "@live/lib/utils";
import type { NearbyRestaurant } from "@live/lib/api/delivery";

interface Props {
  r: NearbyRestaurant & { is_open?: boolean; premium?: boolean; cuisine?: string[] };
  favorite?: boolean;
  onFavorite?: (id: number) => void;
  href?: string;
  onSelect?: () => void;
}

export function RestaurantCard({ r, favorite, onFavorite, href, onSelect }: Props) {
  const sym = r.currency_symbol ?? "₹";
  const link = href ?? `/menu?restaurant=${r.id}`;
  const eta = Math.max(15, Math.round(r.average_prep_minutes + r.distance_km * 3));
  const freeDelivery = r.distance_km <= r.free_delivery_km;

  return (
    <Card className="overflow-hidden group hover:shadow-lg transition-shadow">
      <Link to={link} onClick={onSelect ? (e) => { e.preventDefault(); onSelect(); } : undefined} className="block">
        <div className="relative h-32 sm:h-36 bg-muted">
          {r.cover_image ? (
            <img src={r.cover_image} alt={r.name} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <div className="h-full w-full bg-secondary flex items-center justify-center"><Utensils className="h-10 w-10 text-muted-foreground" /></div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/60 to-transparent p-2">
            <div className="flex items-center gap-1 flex-wrap">
              {r.is_open !== false && (
                <Badge className="bg-primary text-primary-foreground border-0 text-[10px]">Open</Badge>
              )}
              {r.is_open === false && (
                <Badge variant="destructive" className="text-[10px]">Closed</Badge>
              )}
              {freeDelivery && r.delivery_available && (
                <Badge className="bg-secondary text-secondary-foreground border-0 text-[10px]">Free Delivery</Badge>
              )}
              {r.premium && (
                <Badge className="bg-accent text-accent-foreground border-0 text-[10px] gap-0.5">
                  <Sparkles className="h-2.5 w-2.5" /> Premium
                </Badge>
              )}
            </div>
          </div>
          {r.logo && (
            <img src={r.logo} alt="" className="absolute top-2 right-2 h-10 w-10 rounded-lg border-2 border-background object-cover shadow" />
          )}
          {onFavorite && (
            <Button variant="ghost" size="icon"
              type="button"
              onClick={(e) => { e.preventDefault(); onFavorite(r.id); }}
              className="absolute top-2 left-2 h-8 w-8 rounded-full bg-background/90 flex items-center justify-center shadow"
              aria-label="Favorite"
            >
              <Heart className={cn("h-4 w-4", favorite ? "fill-primary text-primary" : "text-muted-foreground")} />
            </Button>
          )}
        </div>
      </Link>
      <div className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Link to={link} onClick={onSelect ? (e) => { e.preventDefault(); onSelect(); } : undefined} className="font-semibold hover:text-primary line-clamp-1">{r.name}</Link>
          {r.rating != null && (
            <span className="inline-flex items-center gap-0.5 text-xs font-medium bg-primary text-primary-foreground rounded px-1.5 py-0.5">
              <Star className="h-3 w-3 fill-primary-foreground" /> {r.rating.toFixed(1)}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{parseCuisines(r.cuisine).join(" · ")}</p>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {r.distance_km.toFixed(1)} km</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> ~{eta} min</span>
          {r.delivery_available && (
            <span className="inline-flex items-center gap-1">
              <Bike className="h-3 w-3" /> {freeDelivery ? "Free" : `${sym}${Math.round((r.distance_km - r.free_delivery_km) * r.charge_per_extra_km)}`}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {r.delivery_available && <Badge variant="outline" className="text-[10px] gap-1"><Bike className="h-2.5 w-2.5" /> Delivery</Badge>}
          {r.pickup_available && <Badge variant="outline" className="text-[10px] gap-1"><ShoppingBag className="h-2.5 w-2.5" /> Pickup</Badge>}
        </div>
      </div>
    </Card>
  );
}
