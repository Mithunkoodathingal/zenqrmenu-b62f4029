import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, MapPin, Navigation, Phone, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import SEO from "@/components/SEO";
import { ServerPending } from "@/components/common/ServerPending";
import { EmptyState } from "@/components/common/EmptyState";
import { plannedApi, isNotAvailable } from "@/lib/api/planned";
import { normalizeError } from "@/api/client";
import { notify } from "@/lib/notify";

const PING_MS = 12_000;

/** Phone-browser screen for delivery staff: start trip → shares location until delivered. */
export default function DeliveryStaffPage() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["my-deliveries"], retry: false, refetchInterval: 20_000, queryFn: plannedApi.myDeliveries });
  const [sharing, setSharing] = useState<number | null>(null);
  const watchId = useRef<number | null>(null);
  const lastSent = useRef(0);

  const stopSharing = () => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null; setSharing(null);
  };
  useEffect(() => stopSharing, []);

  const startSharing = (id: number) => {
    if (!("geolocation" in navigator)) { notify.error("This phone can't share location."); return; }
    stopSharing();
    setSharing(id);
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        if (Date.now() - lastSent.current < PING_MS) return;
        lastSent.current = Date.now();
        plannedApi.pingLocation(id, pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy).catch(() => {});
      },
      () => { notify.error("Location permission is needed to share your trip."); stopSharing(); },
      { enableHighAccuracy: true, maximumAge: 5000 },
    );
  };

  const act = async (id: number, action: "start" | "delivered") => {
    try {
      await plannedApi.setDeliveryState(id, action);
      if (action === "start") startSharing(id); else stopSharing();
      qc.invalidateQueries({ queryKey: ["my-deliveries"] });
    } catch (e) { notify.error(isNotAvailable(e) ? e.message : normalizeError(e).message); }
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO title="My Deliveries | ZenQRMenu" description="Delivery staff trips." noindex />
      <main className="container max-w-lg py-6 space-y-4">
        <h1 className="text-2xl font-bold">My deliveries</h1>
        {sharing && (
          <Card className="p-3 flex items-center gap-2 bg-primary/10 border-primary/30 text-sm">
            <Navigation className="h-4 w-4 text-primary animate-pulse" /> Sharing your location — keep this page open.
          </Card>
        )}
        {q.isLoading && <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
        {isNotAvailable(q.error) && <ServerPending feature="Delivery trips" endpoint={q.error.endpoint} />}
        {q.error && !isNotAvailable(q.error) && <Card className="p-4 text-sm text-destructive">{normalizeError(q.error).message}</Card>}
        {q.data?.length === 0 && <EmptyState title="No deliveries assigned" description="New trips appear here automatically." />}
        {q.data?.map((d) => (
          <Card key={d.id} className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Order #{d.order_id}</p>
              <Badge variant="outline" className="capitalize">{d.status}</Badge>
            </div>
            {d.customer_name && <p className="text-sm">{d.customer_name}</p>}
            {d.address && <p className="text-sm text-muted-foreground flex gap-1"><MapPin className="h-4 w-4 shrink-0" />{d.address}</p>}
            <div className="flex gap-2 flex-wrap">
              {d.customer_phone && <Button asChild size="sm" variant="outline"><a href={`tel:${d.customer_phone}`}><Phone className="h-4 w-4 mr-1" />Call</a></Button>}
              {d.address && <Button asChild size="sm" variant="outline"><a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(d.address)}`}>Map</a></Button>}
              {d.status === "assigned" && <Button size="sm" onClick={() => act(d.id, "start")}><Navigation className="h-4 w-4 mr-1" />Start trip</Button>}
              {d.status === "started" && sharing !== d.id && <Button size="sm" variant="outline" onClick={() => startSharing(d.id)}>Resume sharing</Button>}
              {d.status === "started" && <Button size="sm" onClick={() => act(d.id, "delivered")}><CheckCircle2 className="h-4 w-4 mr-1" />Delivered</Button>}
            </div>
          </Card>
        ))}
      </main>
    </div>
  );
}
