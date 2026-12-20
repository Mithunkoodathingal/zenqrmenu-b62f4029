import { parseCuisines } from "@live/lib/restaurantApi";
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "@live/router-compat";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Clock, MapPin, Phone, Star, Loader2, ArrowRight } from "lucide-react";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import SEO from "@live/components/SEO";
import { Button } from "@live/components/ui/button";
import { Badge } from "@live/components/ui/badge";
import { PublicReviews } from "@live/components/menu/PublicReviews";
import { ServiceSelector, type ServiceMode } from "@live/components/customer/ServiceSelector";
import { FulfillmentDialog } from "@live/components/customer/FulfillmentDialog";
import type { ScheduleChoice } from "@live/components/customer/ScheduledOrderPicker";
import { plannedApi, isNotAvailable } from "@live/lib/api/planned";
import { ServerPending } from "@live/components/common/ServerPending";
import { isDemoRestaurant } from "@live/lib/demo/demoData";
import { isRestaurantOpen } from "@live/lib/workingHours";

export default function RestaurantProfilePage() {
  const { restaurantId } = useParams(); const [params] = useSearchParams(); const navigate = useNavigate();
  const id = Number(restaurantId); const q = useQuery({ queryKey: ["restaurant-profile-public", id], enabled: Number.isFinite(id) && id > 0, queryFn: () => plannedApi.publicRestaurant(id), retry: false });
  const [mode, setMode] = useState<ServiceMode>(params.get("mode") === "delivery" ? "delivery" : params.get("mode") === "catering" ? "catering" : "pickup");
  const [dialog, setDialog] = useState(false); const r = q.data;
  const confirm = (s: ScheduleChoice) => {
    if (!r?.href) return;
    const target = new URL(r.href, window.location.origin); target.searchParams.set("service", mode);
    if (s.mode === "later") { target.searchParams.set("date", s.date); target.searchParams.set("time", s.time); }
    navigate(target.pathname + target.search);
  };
  const offered = !!r && (mode === "pickup" ? r.pickup_available : mode === "delivery" ? r.delivery_available : r.catering_available);
  const open = r?.working_hours ? isRestaurantOpen(r.working_hours).open : r?.is_open;
  return <div className="min-h-screen bg-background"><SEO title={`${r?.name || "Restaurant"} — OrbitDine`} description="Restaurant menu, ordering, contact details and diner reviews." /><Navbar /><main className="container max-w-5xl py-6 space-y-6">
    <Button asChild variant="ghost" className="px-0"><Link to="/"><ArrowLeft className="h-4 w-4 mr-2" />Discover restaurants</Link></Button>
    {q.isLoading && <Loader2 className="animate-spin text-primary" />}{isNotAvailable(q.error) && <ServerPending feature="Restaurant profile" endpoint={q.error.endpoint} />}{q.error && !isNotAvailable(q.error) && <p className="text-destructive">Could not load this restaurant. <Button variant="outline" onClick={() => q.refetch()}>Retry</Button></p>}
    {r && <><header className="border-b pb-6 space-y-4">{r.cover_image && <img src={r.cover_image} alt={isDemoRestaurant(id) ? "Demo food presentation" : r.name} className="w-full h-48 sm:h-64 rounded-lg object-cover" />}<div className="flex flex-wrap justify-between gap-3"><div><h1 className="text-2xl sm:text-3xl font-bold">{r.name}</h1><p className="text-sm text-muted-foreground mt-2">{parseCuisines(r.cuisine).join(" · ")}</p></div><div className="flex gap-2 items-center">{r.rating != null && <Badge variant="secondary"><Star className="h-3 w-3 mr-1" />{r.rating}</Badge>}{open != null && <Badge variant={open ? "default" : "outline"}>{open ? "Open" : "Closed now"}</Badge>}{isDemoRestaurant(id) && <Badge variant="outline">Demo</Badge>}</div></div><p className="text-sm text-muted-foreground flex items-center gap-2"><MapPin className="h-4 w-4" />{r.address}</p><p className="text-sm flex gap-2 items-center"><Clock className="h-4 w-4 text-primary" />Around {r.average_prep_minutes} minutes preparation</p>{r.offers?.map(o => <p key={o} className="text-sm text-primary">{o}</p>)}</header>
    <section className="grid md:grid-cols-[1fr_auto] gap-4 items-center border-b pb-6"><ServiceSelector value={mode} onChange={setMode} catering /><Button disabled={!offered || (mode !== "catering" && !r.href)} onClick={() => mode === "catering" ? navigate(`/catering/${id}`) : setDialog(true)}>{mode === "catering" ? "View catering packages" : "Browse menu"}<ArrowRight className="h-4 w-4 ml-2" /></Button>{!offered && <p className="text-sm text-muted-foreground">This restaurant does not offer {mode}.</p>}{offered && mode !== "catering" && !r.href && <ServerPending feature="Restaurant menu entry" />}</section>
    <PublicReviews restaurantId={id} />
    {dialog && mode !== "catering" && <FulfillmentDialog open mode={mode} hours={r.working_hours} onClose={() => setDialog(false)} onConfirm={confirm} />}
    </>}
  </main><Footer /></div>;
}