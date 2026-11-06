import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, MapPin, SlidersHorizontal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SearchBar } from "@/components/common/SearchBar";
import { EmptyState } from "@/components/common/EmptyState";
import { RestaurantCard } from "@/components/customer/RestaurantCard";
import { plannedApi, isNotAvailable } from "@/lib/api/planned";
import { ServerPending } from "@/components/common/ServerPending";
import { useCurrentLocation, type Coords } from "@/hooks/useCurrentLocation";
import { loadProfile, toggleFavoriteRestaurant } from "@/lib/customerProfile";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { DEMO_ENABLED, KOZHIKODE } from "@/lib/demo/demoData";

type SortKey = "distance" | "eta" | "rating";

export default function NearbyRestaurantsPage() {
  const { request, loading: locLoading, error: locError } = useCurrentLocation();
  const [location, setLocation] = useState<Coords | null>(() =>
    DEMO_ENABLED && new URLSearchParams(window.location.search).get("q") ? ({ ...KOZHIKODE } as Coords) : null);
  const askLocation = async () => {
    try { setLocation(await request()); } catch { /* handled */ }
  };
  const [search, setSearch] = useState("");
  const [radius, setRadius] = useState(10);
  const [openOnly, setOpenOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("distance");
  const [cuisine, setCuisine] = useState<string>("all");
  const [favVersion, setFavVersion] = useState(0);

  const nearbyQuery = useQuery({
    queryKey: ["nearby-restaurants", location?.latitude, location?.longitude, sort],
    enabled: !!location,
    retry: false,
    queryFn: () => plannedApi.nearby(location!.latitude, location!.longitude, 50),
  });

  const favorites = useMemo(() => loadProfile().favoriteRestaurants, [favVersion]);

  const items = useMemo(() => {
    const list = nearbyQuery.data ?? [];
    return list.filter((r) => {
      if (search && !r.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (r.distance_km > radius) return false;
      if (openOnly && (r as any).is_open === false) return false;
      if (cuisine !== "all" && !(r as any).cuisine?.includes(cuisine)) return false;
      return true;
    });
  }, [nearbyQuery.data, search, radius, openOnly, cuisine]);

  const cuisines = useMemo(() => {
    const set = new Set<string>();
    (nearbyQuery.data ?? []).forEach((r) => (r as any).cuisine?.forEach((c: string) => set.add(c)));
    return Array.from(set);
  }, [nearbyQuery.data]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="Nearby Restaurants | ZenQRMenu" description="Discover restaurants near you with live delivery info, ratings, and ETAs." />
      <Navbar />
      <main className="flex-1 container py-6 space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold">Restaurants Near You</h1>
          <p className="text-muted-foreground text-sm">Order pickup or delivery from restaurants nearby.</p>
        </header>

        {!location && (
          <Card className="p-6 text-center space-y-3">
            <MapPin className="h-10 w-10 mx-auto text-primary" />
            <p className="text-sm text-muted-foreground">Share your location to discover nearby restaurants.</p>
            <Button onClick={askLocation} disabled={locLoading}>
              {locLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <MapPin className="h-4 w-4 mr-2" />}
              Use Current Location
            </Button>
            {DEMO_ENABLED && (
              <Button variant="outline" className="ml-2" onClick={() => setLocation({ ...KOZHIKODE } as Coords)}>
                Show Kozhikode (demo)
              </Button>
            )}
            {locError && <p className="text-xs text-red-600">{locError}</p>}
          </Card>
        )}

        {location && (
          <>
            <Card className="p-4 grid gap-4 lg:grid-cols-[1fr_auto_auto_auto] items-end">
              <div>
                <Label className="text-xs">Search</Label>
                <SearchBar value={search} onChange={setSearch} placeholder="Search restaurants…" />
              </div>
              <div className="min-w-[180px]">
                <Label className="text-xs">Within {radius} km</Label>
                <Slider min={1} max={30} step={1} value={[radius]} onValueChange={(v) => setRadius(v[0])} />
              </div>
              <div className="min-w-[140px]">
                <Label className="text-xs">Cuisine</Label>
                <Select value={cuisine} onValueChange={setCuisine}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All cuisines</SelectItem>
                    {cuisines.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[140px]">
                <Label className="text-xs flex items-center gap-1"><SlidersHorizontal className="h-3 w-3" /> Sort</Label>
                <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="distance">Distance</SelectItem>
                    <SelectItem value="eta">ETA</SelectItem>
                    <SelectItem value="rating">Rating</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 lg:col-span-4">
                <Switch id="open-only" checked={openOnly} onCheckedChange={setOpenOnly} />
                <Label htmlFor="open-only" className="text-sm">Open now</Label>
              </div>
            </Card>

            {nearbyQuery.isLoading && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="h-64 animate-pulse bg-muted/30" />
                ))}
              </div>
            )}
            {isNotAvailable(nearbyQuery.error) && (
              <ServerPending feature="Nearby restaurant search" endpoint={nearbyQuery.error.endpoint} />
            )}
            {nearbyQuery.isError && !isNotAvailable(nearbyQuery.error) && (
              <EmptyState title="Could not load restaurants" description="Please try again in a moment." />
            )}
            {!nearbyQuery.isLoading && !nearbyQuery.isError && items.length === 0 && (
              <EmptyState title="No restaurants found" description="Try widening the distance or clearing filters." />
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((r) => (
                <RestaurantCard
                  key={r.id} r={r}
                  href={(r as { href?: string }).href}
                  favorite={favorites.includes(r.id)}
                  onFavorite={(id) => { toggleFavoriteRestaurant(id); setFavVersion((v) => v + 1); }}
                />
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
