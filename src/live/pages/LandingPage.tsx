import { parseCuisines } from "@live/lib/restaurantApi";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "@live/router-compat";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Search, LocateFixed, ArrowRight, Loader2, Store, QrCode } from "lucide-react";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import SEO from "@live/components/SEO";
import { BRAND } from "@live/lib/brand";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Badge } from "@live/components/ui/badge";
import { ServiceSelector, type ServiceMode } from "@live/components/customer/ServiceSelector";
import { RestaurantCard } from "@live/components/customer/RestaurantCard";
import { CuisineIcon } from "@live/components/customer/CuisineIcon";
import { useCurrentLocation } from "@live/hooks/useCurrentLocation";
import { plannedApi } from "@live/lib/api/planned";
import { DEMO_DISCOVERY as DEMO_ENABLED, demoNearby, KOZHIKODE } from "@live/lib/demo/demoData";
import { loadProfile, toggleFavoriteRestaurant } from "@live/lib/customerProfile";
import foodPhotoSrc from "@/assets/dish-spread.jpg";
const foodPhoto = { url: foodPhotoSrc };

export default function LandingPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<ServiceMode>("pickup");
  const [area, setArea] = useState(""); const [search, setSearch] = useState(""); const [cuisine, setCuisine] = useState("all");
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [favVersion, setFavVersion] = useState(0);
  const { request, loading, error } = useCurrentLocation();
  const q = useQuery({ queryKey: ["home-restaurants", coords?.latitude, coords?.longitude], enabled: !!coords || DEMO_ENABLED, retry: false,
    queryFn: () => coords ? plannedApi.nearby(coords.latitude, coords.longitude, 50) : Promise.resolve(demoNearby(KOZHIKODE.latitude, KOZHIKODE.longitude)) });
  const favorites = useMemo(() => loadProfile().favoriteRestaurants, [favVersion]);
  const cuisines = [...new Set((q.data ?? []).flatMap(r => parseCuisines(r.cuisine)))];
  const restaurants = (q.data ?? []).filter(r => (mode === "pickup" ? r.pickup_available : mode === "delivery" ? r.delivery_available : r.catering_available) && (cuisine === "all" || parseCuisines(r.cuisine).includes(cuisine)) && (!coords || r.distance_km <= 25) && `${r.name} ${parseCuisines(r.cuisine).join(" ")}`.toLowerCase().includes(search.toLowerCase()));
  const find = (e: React.FormEvent) => { e.preventDefault(); navigate(`/nearby?${new URLSearchParams({ mode, ...(area.trim() ? { q: area.trim() } : {}) })}`); };
  const locate = async () => { try { setCoords(await request()); } catch { /* location hook displays error */ } };
  return <div className="min-h-screen bg-background">
    <SEO title={BRAND.title} description={BRAND.description} canonical="/" /><Navbar />
    <main>
      <section className="relative isolate overflow-hidden border-b">
        <img src={foodPhoto.url} alt="Malabar biryani, parotta and fish curry" className="absolute inset-0 h-full w-full object-cover object-right" fetchPriority="high" />
        <div className="absolute inset-0 discovery-photo-shade" />
        <div className="container relative py-10 sm:py-14 min-h-[370px] flex items-center">
          <div className="w-full max-w-lg space-y-5">
            <div><p className="text-sm font-medium text-primary mb-2">Discover · order · enjoy</p><h1 className="text-4xl sm:text-5xl font-extrabold">OrbitDine</h1><p className="text-lg mt-3 max-w-sm">Your next meal, from a restaurant you’ll love.</p></div>
            <ServiceSelector value={mode} onChange={setMode} catering />
            <form onSubmit={find} className="flex flex-wrap sm:flex-nowrap gap-2"><div className="relative flex-1 min-w-40"><MapPin className="absolute left-3 top-3 h-4 w-4 text-primary" /><Input className="pl-9 bg-card" aria-label="Your area or city" placeholder="Enter your area or city" value={area} onChange={e => setArea(e.target.value)} /></div><Button type="submit"><Search className="h-4 w-4 mr-2" />Find restaurants</Button></form>
            <Button onClick={locate} disabled={loading} variant="ghost" className="px-0 gap-2">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}Use my current location</Button>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </div>
        </div>
      </section>
      <section className="container py-7 sm:py-10 space-y-6">
        <header className="flex flex-wrap gap-3 items-center justify-between"><div><h2 className="text-2xl font-bold">{mode === "catering" ? "Catering for your occasion" : "Find your next favourite"}</h2><p className="text-sm text-muted-foreground mt-1">{coords ? "Within 25 km of your location" : DEMO_ENABLED ? "Kozhikode · demo restaurant collection" : "Choose a location to see restaurants"}</p></div><Button asChild variant="outline"><Link to={`/nearby?${new URLSearchParams({ mode, ...(coords ? { lat: String(coords.latitude), lng: String(coords.longitude) } : DEMO_ENABLED ? { lat: String(KOZHIKODE.latitude), lng: String(KOZHIKODE.longitude) } : {}) })}`}>Map & filters<ArrowRight className="h-4 w-4 ml-2" /></Link></Button></header>
        <div className="flex gap-2 overflow-x-auto pb-2" aria-label="Cuisine filters"><Button variant={cuisine === "all" ? "default" : "outline"} className="shrink-0 h-12" onClick={() => setCuisine("all")}>All cuisines</Button>{cuisines.map(c => <Button key={c} className="gap-2 h-12 shrink-0" variant={cuisine === c ? "secondary" : "outline"} onClick={() => setCuisine(c)}><CuisineIcon cuisine={c} />{c}</Button>)}</div>
        <div className="relative max-w-sm"><Search className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} aria-label="Search restaurants or cuisines" placeholder="Restaurant or cuisine" className="pl-9" /></div>
        {q.isLoading && <Loader2 className="h-6 w-6 animate-spin text-primary" />}{q.error && <p className="text-destructive">Restaurants could not load. <Button variant="outline" onClick={() => q.refetch()}>Retry</Button></p>}
        {!q.isLoading && !q.error && !restaurants.length && <p className="py-10 text-center text-muted-foreground">No restaurants match this search.</p>}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">{restaurants.map(r => <RestaurantCard key={r.id} r={r} href={`/restaurants/${r.id}?mode=${mode}`} favorite={favorites.includes(r.id)} onFavorite={id => { toggleFavoriteRestaurant(id); setFavVersion(v => v + 1); }} />)}</div>
      </section>
      <section className="border-y bg-forest text-forest-foreground"><div className="container py-7 flex flex-wrap gap-6 justify-between items-center"><div><h2 className="text-xl font-bold flex items-center gap-2"><Store className="h-5 w-5 text-primary" />Run your restaurant with OrbitDine</h2><p className="text-sm text-forest-foreground/75 mt-2">Orders, kitchen, delivery, menus and inventory — one restaurant workspace.</p></div><Button asChild variant="outline" className="text-foreground"><Link to="/login">Restaurant portal<ArrowRight className="ml-2 h-4 w-4" /></Link></Button></div></section>
      <div className="container py-6 flex flex-wrap gap-2 items-center text-sm text-muted-foreground"><QrCode className="h-4 w-4" /><span>Dining in? Open the QR menu at your table.</span><Badge variant="outline">Dine-in</Badge></div>
    </main><Footer />
  </div>;
}
