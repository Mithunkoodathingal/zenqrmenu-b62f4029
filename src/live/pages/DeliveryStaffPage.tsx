import { FeatureGate } from "@live/components/subscription/FeatureGate";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, MapPin, Navigation, Phone, CheckCircle2 } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Badge } from "@live/components/ui/badge";
import SEO from "@live/components/SEO";
import { ServerPending } from "@live/components/common/ServerPending";
import { EmptyState } from "@live/components/common/EmptyState";
import { plannedApi, isNotAvailable } from "@live/lib/api/planned";
import { normalizeError } from "@live/api/client";
import { notify } from "@live/lib/notify";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@live/components/ui/dialog";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { KeyRound, LogOut } from "lucide-react";
import { useNavigate } from "@live/router-compat";
import { apiLogout } from "@live/lib/api";
import { clearStoredUser, clearToken } from "@live/lib/auth";

const PING_MS = 12_000;

/** Phone-browser screen for delivery staff: start trip → shares location until delivered. */
export default function DeliveryStaffPage() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["my-deliveries"],
    retry: false,
    refetchInterval: 20_000,
    queryFn: plannedApi.myDeliveries,
  });
  const me = useQuery({ queryKey: ["staff-me"], retry: false, queryFn: plannedApi.staffMe });
  const navigate = useNavigate();
  const [handover, setHandover] = useState<{ id: number; order: string } | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sharing, setSharing] = useState<number | null>(null);
  const watchId = useRef<number | null>(null);
  const lastSent = useRef(0);

  const stopSharing = () => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    setSharing(null);
  };
  useEffect(() => stopSharing, []);

  const startSharing = (id: number) => {
    if (!("geolocation" in navigator)) {
      notify.error("This phone can't share location.");
      return;
    }
    stopSharing();
    setSharing(id);
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        if (Date.now() - lastSent.current < PING_MS) return;
        lastSent.current = Date.now();
        plannedApi
          .pingLocation(id, pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy)
          .catch(() => {});
      },
      () => {
        notify.error("Location permission is needed to share your trip.");
        stopSharing();
      },
      { enableHighAccuracy: true, maximumAge: 5000 },
    );
  };

  const act = async (id: number) => {
    try {
      await plannedApi.setDeliveryState(id, "start");
      startSharing(id);
      qc.invalidateQueries({ queryKey: ["my-deliveries"] });
    } catch (e) {
      notify.error(isNotAvailable(e) ? e.message : normalizeError(e).message);
    }
  };
  /** A trip is only delivered once the diner's 4-digit code is entered and the server accepts it. */
  const confirmHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handover || code.length !== 4) return;
    setBusy(true);
    setCodeError(null);
    try {
      await plannedApi.setDeliveryState(handover.id, "delivered", code);
      stopSharing();
      setHandover(null);
      notify.success("Delivery confirmed");
      qc.invalidateQueries({ queryKey: ["my-deliveries"] });
    } catch (err) {
      setCodeError(isNotAvailable(err) ? err.message : normalizeError(err).message);
    } finally {
      setBusy(false);
    }
  };
  const signOut = async () => {
    try { await apiLogout(); } catch { /* signing out locally is enough */ }
    stopSharing(); clearToken(); clearStoredUser(); qc.clear();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO title="My Deliveries | OrbitDine" description="Delivery staff trips." noindex />
      <main className="container max-w-lg py-6 space-y-4">
        <FeatureGate feature="delivery">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold">My deliveries</h1>
              {me.data && <p className="text-sm text-muted-foreground truncate">{me.data.name}{me.data.branch_name ? ` · ${me.data.branch_name}` : ""}</p>}
            </div>
            <Button variant="outline" size="sm" onClick={signOut}><LogOut className="h-4 w-4 mr-1" />Sign out</Button>
          </div>
          {sharing && (
            <Card className="p-3 flex items-center gap-2 bg-primary/10 border-primary/30 text-sm">
              <Navigation className="h-4 w-4 text-primary animate-pulse" /> Sharing your location —
              keep this page open.
            </Card>
          )}
          {q.isLoading && (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}
          {isNotAvailable(q.error) && (
            <ServerPending feature="Delivery trips" endpoint={q.error.endpoint} />
          )}
          {q.error && !isNotAvailable(q.error) && (
            <Card className="p-4 text-sm text-destructive">{normalizeError(q.error).message}</Card>
          )}
          {q.data?.length === 0 && (
            <EmptyState
              title="No deliveries assigned"
              description="New trips appear here automatically."
            />
          )}
          {q.data?.map((d) => (
            <Card key={d.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold">Order {d.order_number ?? `#${d.order_id}`}</p>
                <Badge variant="outline" className="capitalize">
                  {d.status}
                </Badge>
              </div>
              {d.customer_name && <p className="text-sm">{d.customer_name}</p>}
              {d.address && (
                <p className="text-sm text-muted-foreground flex gap-1">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {d.address}
                </p>
              )}
              <div className="flex gap-2 flex-wrap">
                {d.customer_phone && (
                  <Button asChild size="sm" variant="outline">
                    <a href={`tel:${d.customer_phone}`}>
                      <Phone className="h-4 w-4 mr-1" />
                      Call
                    </a>
                  </Button>
                )}
                {d.address && (
                  <Button asChild size="sm" variant="outline">
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(d.address)}`}
                    >
                      Map
                    </a>
                  </Button>
                )}
                {d.status === "assigned" && (
                  <Button size="sm" onClick={() => act(d.id)}>
                    <Navigation className="h-4 w-4 mr-1" />
                    Start trip
                  </Button>
                )}
                {d.status === "started" && sharing !== d.id && (
                  <Button size="sm" variant="outline" onClick={() => startSharing(d.id)}>
                    Resume sharing
                  </Button>
                )}
                {d.status === "started" && (
                  <Button size="sm" onClick={() => { setHandover({ id: d.id, order: d.order_number ?? `#${d.order_id}` }); setCode(""); setCodeError(null); }}>
                    <KeyRound className="h-4 w-4 mr-1" />
                    Confirm handover
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </FeatureGate>
      </main>
      <Dialog open={!!handover} onOpenChange={(o) => !o && setHandover(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm handover · {handover?.order}</DialogTitle>
            <DialogDescription>Ask the customer for the 4-digit code shown on their order tracking page, then hand over the food.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={confirmHandover}>
            <div>
              <Label htmlFor="rider-handover-code">Customer's handover code</Label>
              <Input id="rider-handover-code" className="mt-1 h-14 text-center text-2xl tracking-[0.5em] font-semibold" required pattern="[0-9]{4}" maxLength={4}
                inputMode="numeric" autoComplete="one-time-code" autoFocus value={code}
                onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 4)); setCodeError(null); }} />
              {codeError && <p role="alert" className="mt-2 text-sm text-destructive">{codeError}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={busy || code.length !== 4}>
              <CheckCircle2 className="h-4 w-4 mr-1" />{busy ? "Checking…" : "Mark as delivered"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
