import { useState } from "react";
import { Link, useNavigate } from "@live/router-compat";
import { ArrowRight, MapPin, UserRound, Store, ShoppingBag, Bike, Users, LocateFixed, Loader2 } from "lucide-react";
import { useCurrentLocation } from "@live/hooks/useCurrentLocation";
import { cn } from "@live/lib/utils";

type Mode = "pickup" | "delivery" | "catering";
const MODES: { id: Mode; label: string; icon: typeof Bike }[] = [
  { id: "pickup", label: "Pick-up", icon: ShoppingBag },
  { id: "delivery", label: "Delivery", icon: Bike },
  { id: "catering", label: "Catering", icon: Users },
];
import { Button } from "@live/components/ui/button";
import dinerHero from "@live/assets/diner-hero.jpg";
import ownerHero from "@live/assets/owner-hero.jpg";

/** Two doors on the home page: diners on the left, restaurant owners on the right. */
export default function AudienceSplit() {
  const navigate = useNavigate();
  const [place, setPlace] = useState("");
  const [mode, setMode] = useState<Mode>("pickup");
  const { request, loading, error } = useCurrentLocation();

  const findFood = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams({ mode });
    if (place.trim()) p.set("q", place.trim());
    navigate(`/nearby?${p}`);
  };
  const useMyLocation = async () => {
    try {
      const c = await request();
      navigate(`/nearby?${new URLSearchParams({ mode, lat: String(c.latitude), lng: String(c.longitude) })}`);
    } catch { /* message shown below */ }
  };

  return (
    <section className="container pt-6 pb-12">
      <div className="grid gap-5 md:grid-cols-2">
        {/* Diners */}
        <div className="relative overflow-hidden rounded-3xl min-h-[460px] flex items-end">
          <img src={dinerHero} alt="Biryani and parotta served on a table" width={1024} height={896}
            className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent" />
          <div className="relative w-full p-6 sm:p-8 text-center text-background">
            <p className="font-semibold text-lg">Feeling hungry?</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold font-heading leading-tight">
              Find nearby restaurants
            </h2>
            <div role="radiogroup" aria-label="How do you want your food?" className="mt-5 grid grid-cols-3 gap-1 rounded-full bg-background/95 p-1 text-foreground max-w-md mx-auto">
              {MODES.map((m) => (
                <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} onClick={() => setMode(m.id)}
                  className={cn("inline-flex items-center justify-center gap-1 rounded-full px-1 sm:px-3.5 py-1.5 text-xs sm:text-sm whitespace-nowrap font-medium transition-colors",
                    mode === m.id ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>
                  <m.icon className="h-4 w-4" /> {m.label}
                </button>
              ))}
            </div>
            <form onSubmit={findFood} className="mt-6 mx-auto flex max-w-md items-center gap-2 rounded-full bg-background p-1.5 pl-4 text-foreground">
              <MapPin className="h-5 w-5 shrink-0 text-primary" />
              <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Enter your area or city"
                aria-label="Your area or city" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
              <Button type="submit" size="sm" variant="hero" className="rounded-full shrink-0">
                Find restaurants <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </form>
            <button type="button" onClick={useMyLocation} disabled={loading}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline disabled:opacity-70">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />} Use my current location
            </button>
            {error && <p className="mt-1 text-xs opacity-90">{error}. Type your area instead.</p>}
            <br />
            <Link to="/account/login" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
              <UserRound className="h-4 w-4" /> Diner sign in
            </Link>
          </div>
        </div>

        {/* Restaurants */}
        <div className="relative overflow-hidden rounded-3xl min-h-[460px] flex items-end">
          <img src={ownerHero} alt="Restaurant owner checking orders on a tablet" width={1024} height={896}
            className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent" />
          <div className="relative w-full p-6 sm:p-8 text-center text-background">
            <p className="font-semibold text-lg">Own a restaurant?</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold font-heading leading-tight">
              Digital menus, made simple
            </h2>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/register" className="w-full sm:w-auto">
                <Button variant="hero" size="lg" className="w-full rounded-full px-8">Get started free</Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full rounded-full px-8 text-foreground">
                  <Store className="h-4 w-4 mr-1" /> Restaurant login
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-sm opacity-80">No credit card required · Free forever plan</p>
          </div>
        </div>
      </div>
    </section>
  );
}
