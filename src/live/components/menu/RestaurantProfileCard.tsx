import { useEffect, useState } from "react";
import { Phone, Mail, Star, MapPin, ExternalLink } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Badge } from "@live/components/ui/badge";
import { Button } from "@live/components/ui/button";
import { reviewsApi } from "@live/lib/api/reviews";
import { isGoogleBusinessUrl, parseCuisines } from "@live/lib/restaurantApi";

interface Props {
  restaurantId?: number | string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  cuisines?: unknown;
  googleBusinessUrl?: string;
}

/** Public restaurant profile: cuisines, contact, Zen review summary and Google Business link. */
export function RestaurantProfileCard({ restaurantId, name, address, phone, email, cuisines = [], googleBusinessUrl }: Props) {
  const cuisineNames = parseCuisines(cuisines);
  const [summary, setSummary] = useState<{ avg: number; count: number } | null>(null);

  useEffect(() => {
    if (restaurantId == null) return;
    reviewsApi.publicList(restaurantId)
      .then((d) => setSummary({ avg: d.average_rating, count: d.count }))
      .catch(() => setSummary(null));
  }, [restaurantId]);

  const google = googleBusinessUrl && isGoogleBusinessUrl(googleBusinessUrl) ? googleBusinessUrl : null;
  const directions = address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}` : null;
  const hasAnything = cuisineNames.length || phone || email || google || directions || summary;
  if (!hasAnything) return null;

  return (
    <Card className="mx-4 mt-3 p-4 space-y-3 sm:mx-auto sm:max-w-lg">
      {cuisineNames.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {cuisineNames.map((c) => <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>)}
        </div>
      )}

      <Button variant="ghost"
        type="button"
        onClick={() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        className="flex items-center gap-2 text-sm hover:underline"
      >
        <Star className="h-4 w-4 fill-primary text-primary" />
        {summary && summary.count > 0
          ? <span><strong>{summary.avg.toFixed(1)}</strong> · {summary.count} {summary.count === 1 ? "review" : "reviews"} from diners</span>
          : <span className="text-muted-foreground">No reviews yet — see reviews</span>}
      </Button>

      <div className="flex flex-wrap gap-2">
        {phone && (
          <Button asChild size="sm" variant="outline"><a href={`tel:${phone.replace(/[^\d+]/g, "")}`}><Phone className="h-3.5 w-3.5 mr-1" />Call</a></Button>
        )}
        {email && (
          <Button asChild size="sm" variant="outline"><a href={`mailto:${email}`}><Mail className="h-3.5 w-3.5 mr-1" />Email</a></Button>
        )}
        {directions && (
          <Button asChild size="sm" variant="outline"><a href={directions} target="_blank" rel="noopener noreferrer"><MapPin className="h-3.5 w-3.5 mr-1" />Directions</a></Button>
        )}
      </div>

      {google && (
        <a href={google} target="_blank" rel="noopener noreferrer"
          className="flex items-center justify-between gap-3 rounded-lg border p-3 hover:border-primary transition-colors">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-muted font-bold text-primary">G</span>
            <div>
              <p className="text-sm font-semibold">See us on Google</p>
              <p className="text-xs text-muted-foreground">Google rating, photos and opening hours</p>
            </div>
          </div>
          <ExternalLink className="h-4 w-4 text-muted-foreground" />
        </a>
      )}
    </Card>
  );
}
