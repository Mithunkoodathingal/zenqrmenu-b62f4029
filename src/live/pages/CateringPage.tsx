import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "@live/router-compat";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Loader2, Minus, Plus, Users } from "lucide-react";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import SEO from "@live/components/SEO";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Textarea } from "@live/components/ui/textarea";
import { Badge } from "@live/components/ui/badge";
import { ServerPending } from "@live/components/common/ServerPending";
import { usePublicRestaurant } from "@live/hooks/usePublicRestaurant";
import { cateringApi, cateringEstimate, type CateringPackage } from "@live/lib/api/catering";
import { customerSession, isNotAvailable } from "@live/lib/api/planned";
import { isDemoRestaurant } from "@live/lib/demo/demoData";
import { notify } from "@live/lib/notify";

const todayPlus = (d: number) => { const t = new Date(); t.setDate(t.getDate() + d); return t.toISOString().slice(0, 10); };

/** Catering is its own flow: packages, event details, enquiry — never the normal order endpoint. */
export default function CateringPage() {
  const { restaurantId } = useParams();
  const id = Number(restaurantId);
  const navigate = useNavigate();
  const session = customerSession.get();
  const restaurant = usePublicRestaurant(id);
  const pkgs = useQuery({ queryKey: ["catering-packages", id], enabled: !!id, retry: false, queryFn: () => cateringApi.packages(id) });

  const [sel, setSel] = useState<Record<number, number>>({});
  const [guests, setGuests] = useState(25);
  const [date, setDate] = useState(todayPlus(3));
  const [time, setTime] = useState("12:30");
  const [venue, setVenue] = useState("");
  const [name, setName] = useState(session?.customer?.name ?? "");
  const [phone, setPhone] = useState(session?.customer?.phone ?? "");
  const [notes, setNotes] = useState("");

  const list: CateringPackage[] = pkgs.data ?? [];
  const estimate = useMemo(() => cateringEstimate(list, sel, guests), [list, sel, guests]);
  const chosen = Object.entries(sel).filter(([, q]) => q > 0).map(([k, q]) => ({ package_id: Number(k), quantity: q }));
  const tooSoon = date < todayPlus(2);
  const canSubmit = !!session && chosen.length > 0 && guests > 0 && !!venue.trim() && !!name.trim() && /^\+?[\d\s-]{8,}$/.test(phone) && !tooSoon;

  const submit = useMutation({
    mutationFn: () => cateringApi.submit({ restaurant: id, packages: chosen, event_date: date, event_time: time, guest_count: guests, venue_address: venue.trim(), contact_name: name.trim(), contact_phone: phone.trim(), contact_email: session?.customer?.email, special_instructions: notes.trim() || undefined }),
    onSuccess: (e) => { notify.success("Catering enquiry sent"); navigate(`/catering/enquiry/${e.id}`); },
    onError: (e) => notify.error(isNotAvailable(e) ? "Catering enquiries aren't available on the server yet." : (e as Error).message),
  });
  const bump = (p: CateringPackage, d: number) => setSel((s) => ({ ...s, [p.id]: Math.max(0, (s[p.id] ?? 0) + d) }));

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="Catering | OrbitDine" description="Order catering packages for your event." noindex />
      <Navbar />
      <main className="flex-1 container max-w-5xl py-6 space-y-6">
        <Link to={`/nearby?mode=catering`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Nearby restaurants</Link>
        <header className="flex items-center gap-4">
          {restaurant.data?.logo && <img src={restaurant.data.logo} alt="" className="h-14 w-14 rounded-xl object-cover border" />}
          <div>
            <p className="text-sm font-medium text-primary">Catering</p>
            <h1 className="text-2xl sm:text-3xl font-bold">{restaurant.data?.name ?? "Restaurant"}</h1>
            {isDemoRestaurant(id) && <Badge variant="secondary" className="mt-1">Demo — test enquiries only</Badge>}
          </div>
        </header>

        {pkgs.isLoading && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
        {pkgs.error && (isNotAvailable(pkgs.error)
          ? <ServerPending feature="Catering packages" endpoint="GET /menu/api/restaurants/{id}/catering-packages/" />
          : <Card className="p-4 text-sm text-destructive">Couldn't load catering packages. Try again shortly.</Card>)}
        {pkgs.data && list.length === 0 && <Card className="p-6 text-center text-sm text-muted-foreground">This restaurant hasn't added catering packages yet.</Card>}

        {list.length > 0 && (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <section aria-label="Catering packages" className="grid gap-4 sm:grid-cols-2">
                {list.map((p) => (
                  <Card key={p.id} className={`p-4 flex flex-col gap-3 ${sel[p.id] ? "border-primary" : ""}`}>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-semibold">{p.name}</h2>
                      {p.is_veg && <Badge variant="outline">Veg</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{p.description}</p>
                    <ul className="text-xs text-muted-foreground list-disc pl-4">{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
                    <div className="mt-auto flex items-center justify-between">
                      <div>
                        <p className="font-bold">₹{p.price}{p.pricing === "per_guest" ? " / guest" : ""}</p>
                        <p className="text-xs text-muted-foreground">{p.pricing === "per_guest" ? `Min ${p.min_guests ?? 1} guests` : `Serves ${p.serves ?? "—"}`}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="icon" variant="outline" aria-label={`Fewer ${p.name}`} onClick={() => bump(p, -1)} disabled={!sel[p.id]}><Minus className="h-4 w-4" /></Button>
                        <span className="w-6 text-center font-semibold">{sel[p.id] ?? 0}</span>
                        <Button size="icon" variant="outline" aria-label={`More ${p.name}`} onClick={() => bump(p, 1)}><Plus className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </section>

              <Card className="p-4 space-y-4">
                <h2 className="font-semibold inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />Event details</h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div><Label htmlFor="c-date">Event date</Label><Input id="c-date" type="date" min={todayPlus(2)} value={date} onChange={(e) => setDate(e.target.value)} /></div>
                  <div><Label htmlFor="c-time">Event time</Label><Input id="c-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
                  <div><Label htmlFor="c-guests">Guests</Label><Input id="c-guests" type="number" min={1} value={guests} onChange={(e) => setGuests(Math.max(0, Number(e.target.value)))} /></div>
                </div>
                {tooSoon && <p className="text-xs text-destructive">Catering needs at least 2 days' notice.</p>}
                <div><Label htmlFor="c-venue">Event address</Label><Textarea id="c-venue" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Venue name, street, area, city" /></div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><Label htmlFor="c-name">Contact name</Label><Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} /></div>
                  <div><Label htmlFor="c-phone">Contact phone</Label><Input id="c-phone" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
                </div>
                <div><Label htmlFor="c-notes">Special instructions</Label><Textarea id="c-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Dietary needs, serving staff, setup time…" /></div>
              </Card>
            </div>

            <aside className="lg:sticky lg:top-24 h-fit">
              <Card className="p-4 space-y-3">
                <h2 className="font-semibold inline-flex items-center gap-2"><Users className="h-4 w-4 text-primary" />Summary</h2>
                {chosen.length === 0 && <p className="text-sm text-muted-foreground">Add a package to get an estimate.</p>}
                {chosen.map((c) => { const p = list.find((x) => x.id === c.package_id)!; return (
                  <div key={c.package_id} className="flex justify-between text-sm"><span>{c.quantity} × {p.name}</span><span>₹{cateringEstimate([p], { [p.id]: c.quantity }, guests).toLocaleString("en-IN")}</span></div>
                ); })}
                <div className="border-t pt-2 flex justify-between font-semibold"><span>Estimated total</span><span>₹{estimate.toLocaleString("en-IN")}</span></div>
                <p className="text-xs text-muted-foreground">The restaurant confirms the final quote. No payment is taken now.</p>
                {!session && <p className="text-sm">Please <Link className="text-primary underline" to="/account/login">sign in</Link> to send a catering enquiry.</p>}
                <Button className="w-full" disabled={!canSubmit || submit.isPending} onClick={() => submit.mutate()}>
                  {submit.isPending && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}Send catering enquiry
                </Button>
              </Card>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
