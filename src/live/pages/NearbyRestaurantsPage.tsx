import { parseCuisines } from "@live/lib/restaurantApi";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@live/router-compat";
import { RestaurantMap } from "@live/components/maps/RestaurantMap";
import { ServiceSelector, type ServiceMode } from "@live/components/customer/ServiceSelector";
import { CuisineIcon } from "@live/components/customer/CuisineIcon";
import { FulfillmentDialog } from "@live/components/customer/FulfillmentDialog";
import type { NearbyRestaurant } from "@live/lib/api/delivery";
import { isRestaurantOpen } from "@live/lib/workingHours";
import type { ScheduleChoice } from "@live/components/customer/ScheduledOrderPicker";
import { useQuery } from "@tanstack/react-query";
import { Loader2, MapPin, SlidersHorizontal } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Slider } from "@live/components/ui/slider";
import { Switch } from "@live/components/ui/switch";
import { Label } from "@live/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { SearchBar } from "@live/components/common/SearchBar";
import { EmptyState } from "@live/components/common/EmptyState";
import { RestaurantCard } from "@live/components/customer/RestaurantCard";
import { plannedApi, isNotAvailable } from "@live/lib/api/planned";
import { ServerPending } from "@live/components/common/ServerPending";
import { useCurrentLocation, type Coords } from "@live/hooks/useCurrentLocation";
import { loadProfile, toggleFavoriteRestaurant } from "@live/lib/customerProfile";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import SEO from "@live/components/SEO";
import { DEMO_DISCOVERY as DEMO_ENABLED, KOZHIKODE } from "@live/lib/demo/demoData";
import { searchAddress } from "@live/lib/geocoding";

type SortKey = "distance" | "eta" | "rating";

export default function NearbyRestaurantsPage() {
  const navigate = useNavigate();
  const linkParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const [service, setService] = useState<ServiceMode>(() => {
    const m = linkParams.get("mode");
    return m === "delivery" || m === "catering" ? m : "pickup";
  });
  const [selected, setSelected] = useState<{ restaurant: NearbyRestaurant; mode: "pickup" | "delivery" } | null>(null);
  const start = (r: NearbyRestaurant, mode: ServiceMode) => {
    if (mode === "catering") { navigate(`/catering/${r.id}`); return; }
    // Close the map pin's popup so it doesn't linger behind the details dialog.
    document.querySelectorAll<HTMLElement>(".leaflet-popup-close-button").forEach((b) => b.click());
    setSelected({ restaurant: r, mode });
  };
  const confirm = (schedule: ScheduleChoice) => {
    if (!selected) return;
    const r = selected.restaurant;
    const params = new URLSearchParams({ service: selected.mode });
    if (schedule.mode === "later") { params.set("date", schedule.date); params.set("time", schedule.time); }
    navigate(`${r.href ?? `/menu?restaurant=${r.id}`}${r.href?.includes("?") || !r.href ? "&" : "?"}${params}`);
  };
  const { request, loading: locLoading, error: locError } = useCurrentLocation();
  // Home page links pass either coordinates (current location) or a typed area.
  const [location, setLocation] = useState<Coords | null>(() => {
    const lat = Number(linkParams.get("lat")), lng = Number(linkParams.get("lng"));
    return linkParams.get("lat") && Number.isFinite(lat) && Number.isFinite(lng) ? ({ latitude: lat, longitude: lng } as Coords) : null;
  });
  const [areaError, setAreaError] = useState<string | null>(null);
  useEffect(() => {
    const q = linkParams.get("q")?.trim();
    if (!q || location) return;
    const ctl = new AbortController();
    searchAddress(q, ctl.signal)
      .then((r) => {
        if (r[0]) setLocation({ latitude: r[0].latitude, longitude: r[0].longitude } as Coords);
        else if (DEMO_ENABLED) setLocation({ ...KOZHIKODE } as Coords);
        else setAreaError(`We couldn't find “${q}”. Try another area or use your current location.`);
      })
      .catch(() => { if (DEMO_ENABLED) setLocation({ ...KOZHIKODE } as Coords); else setAreaError("Area search is unavailable right now. Use your current location instead."); });
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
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
    queryFn: () => location ? plannedApi.nearby(location.latitude, location.longitude, 50) : Promise.resolve([]),
  });

  const favorites = useMemo(() => loadProfile().favoriteRestaurants, [favVersion]);

  const items = useMemo(() => {
    const list = nearbyQuery.data ?? [];
    return list.filter((r) => {
      if (search && !`${r.name} ${parseCuisines(r.cuisine).join(" ")}`.toLowerCase().includes(search.toLowerCase())) return false;
      if (r.distance_km > radius) return false;
      if (openOnly && (r.working_hours ? !isRestaurantOpen(r.working_hours).open : r.is_open === false)) return false;
      if (cuisine !== "all" && !parseCuisines(r.cuisine).includes(cuisine)) return false;
      if (service === "pickup" && !r.pickup_available) return false;
      if (service === "delivery" && !r.delivery_available) return false;
      if (service === "catering" && !r.catering_available) return false;
      return true;
    }).sort((a, b) => sort === "rating" ? (b.rating ?? 0) - (a.rating ?? 0) : sort === "eta" ? (a.average_prep_minutes + a.distance_km * 3) - (b.average_prep_minutes + b.distance_km * 3) : a.distance_km - b.distance_km);
  }, [nearbyQuery.data, search, radius, openOnly, cuisine, service, sort]);

  const cuisines = useMemo(() => {
    const set = new Set<string>();
    (nearbyQuery.data ?? []).forEach((r) => parseCuisines(r.cuisine).forEach((c) => set.add(c)));
    return Array.from(set);
  }, [nearbyQuery.data]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="Nearby Restaurants | OrbitDine" description="Discover restaurants near you with live delivery info, ratings, and ETAs." />
      <Navbar />
      <main className="flex-1 container py-6 space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold">Restaurants Near You</h1>
          <ServiceSelector value={service} onChange={setService} catering />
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
            {areaError && <p className="text-xs text-red-600">{areaError}</p>}
          </Card>
        )}

        {location && (
          <>
            <RestaurantMap center={location} zoom={14} height={380} followCenter markers={items.flatMap((r) => r.latitude != null && r.longitude != null ? [{ id: String(r.id), latitude: r.latitude, longitude: r.longitude, label: r.name, popup: <div className="space-y-2 min-w-[210px] text-foreground"><h3 className="font-semibold">{r.name}</h3><div className="text-xs text-muted-foreground">{r.distance_km.toFixed(1)} km from your search · {parseCuisines(r.cuisine).join(" · ")}</div>{r.offers?.map((offer) => <p key={offer} className="text-xs text-primary">{offer}</p>)}<div className="flex flex-wrap gap-1">{r.pickup_available && <Button size="sm" onClick={() => start(r, "pickup")}>Pick-up</Button>}{r.delivery_available && <Button size="sm" variant="outline" onClick={() => start(r, "delivery")}>Delivery</Button>}{r.catering_available && <Button size="sm" variant="outline" onClick={() => start(r, "catering")}>Catering</Button>}</div></div> }] : [])} />
            <div className="flex flex-wrap gap-2" aria-label="Cuisine filters"><Button variant={cuisine === "all" ? "default" : "outline"} onClick={() => setCuisine("all")}>All cuisines</Button>{cuisines.map((c) => <Button key={c} variant={cuisine === c ? "secondary" : "outline"} className="gap-2 h-12" onClick={() => setCuisine(c)}><CuisineIcon cuisine={c} />{c}</Button>)}</div>
            <div className="p-0 grid gap-4 lg:grid-cols-[1fr_auto_auto_auto] items-end">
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
            </div>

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
                  href={r.href}
                  onSelect={() => start(r, service)}
                  favorite={favorites.includes(r.id)}
                  onFavorite={(id) => { toggleFavoriteRestaurant(id); setFavVersion((v) => v + 1); }}
                />
              ))}
            </div>
          </>
        )}
      </main>
      {selected && <FulfillmentDialog key={`${selected.restaurant.id}-${selected.mode}`} open onClose={() => setSelected(null)} mode={selected.mode} hours={selected.restaurant.working_hours} onConfirm={confirm} />}
      <Footer />
    </div>
  );
}
