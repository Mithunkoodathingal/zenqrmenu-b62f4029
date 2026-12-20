import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bike, Truck, ArrowRight, KeyRound, Loader2, RefreshCw } from "lucide-react";
import { fetchOrders, updateOrderStatus, type Order } from "@live/lib/orderApi";
import { portalOperations } from "@live/lib/api/portalOperations";
import { DEMO_ENABLED } from "@live/lib/demo/demoData";
import { isDemoOwnerSession } from "@live/lib/demo/owner/db";
import { AssignPartnerDialog } from "@live/components/delivery/AssignPartnerDialog";
import { Button } from "@live/components/ui/button";
import { Badge } from "@live/components/ui/badge";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@live/components/ui/select";
import { ServerPending } from "@live/components/common/ServerPending";
import { notify } from "@live/lib/notify";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@live/components/ui/dialog";

export default function DeliveryDispatch() {
  const qc = useQueryClient(); const demo = DEMO_ENABLED && isDemoOwnerSession();
  const q = useQuery({ queryKey: ["dispatch-orders"], queryFn: () => fetchOrders(), retry: false, refetchInterval: 5000 });
  const [filter, setFilter] = useState("active"); const [busy, setBusy] = useState(false);
  const [assignment, setAssignment] = useState<Order | null>(null);
  const [handover, setHandover] = useState<Order | null>(null); const [code, setCode] = useState("");
  const [scenario, setScenario] = useState<"success" | "failure" | "timeout">("success");
  const refresh = () => { qc.invalidateQueries({ queryKey: ["dispatch-orders"] }); qc.invalidateQueries({ queryKey: ["my-orders"] }); qc.invalidateQueries({ queryKey: ["dashboardWidgets"] }); };
  const run = async (fn: () => Promise<unknown>) => { setBusy(true); try { await fn(); refresh(); } catch (e) { notify.error("Could not update delivery", e as Error); } finally { setBusy(false); } };
  const rows = (q.data ?? []).filter(o => o.order_type !== "dinein" && (o.order_type === "delivery" || o.order_type === "pickup")).filter(o => filter === "all" || !["completed", "cancelled"].includes(o.status));
  return <div className="space-y-6">
    <header className="flex flex-wrap gap-3 justify-between"><div><h1 className="text-2xl font-bold">Delivery & handover</h1><p className="text-sm text-muted-foreground">Pickup counter · restaurant riders · Porter</p></div><Button variant="outline" size="icon" aria-label="Refresh deliveries" onClick={refresh}><RefreshCw className="h-4 w-4" /></Button></header>
    {demo ? <div className="flex flex-wrap items-center justify-between gap-3 bg-secondary p-3 rounded-md"><Badge variant="outline">Demo only · no provider contacted</Badge><Select value={scenario} onValueChange={v => setScenario(v as typeof scenario)}><SelectTrigger className="w-52" aria-label="Porter test outcome"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="success">Porter: booking succeeds</SelectItem><SelectItem value="failure">Porter: booking fails</SelectItem><SelectItem value="timeout">Porter: request times out</SelectItem></SelectContent></Select></div> : <ServerPending feature="Porter quotes & booking" />}
    <div className="flex gap-2"><Button variant={filter === "active" ? "default" : "outline"} onClick={() => setFilter("active")}>Active</Button><Button variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>All orders</Button></div>
    {q.isLoading && <Loader2 className="animate-spin text-primary" />}{q.error && <div className="text-destructive">Could not load deliveries. <Button variant="outline" onClick={refresh}>Retry</Button></div>}
    {!q.isLoading && !q.error && rows.length === 0 && <p className="py-12 text-center text-muted-foreground">No pickup or delivery orders here.</p>}
    <div className="space-y-4">{rows.map(o => {
      const d = portalOperations.dispatch(o.id); const ended = ["completed", "cancelled"].includes(o.status);
      return <article key={o.id} className="border rounded-lg p-4 bg-card space-y-4">
        <div className="flex flex-wrap justify-between gap-2"><div><h2 className="font-semibold">#{o.id} · {o.customer_name || "Diner"}</h2><p className="text-xs text-muted-foreground">{o.branch_name} · {o.customer_phone}</p></div><Badge variant="outline" className="capitalize">{o.order_type}</Badge></div>
        {o.customer_address && <p className="text-sm">{o.customer_address}</p>}
        <div className="grid sm:grid-cols-3 gap-4 border-y py-3"><div><p className="text-xs text-muted-foreground">Food preparation</p><p className="font-medium capitalize">{o.kitchen_status || o.status}</p></div><div><p className="text-xs text-muted-foreground">Delivery progress</p><p className="font-medium capitalize">{d?.state.replace(/_/g, " ") || (o.delivery_partner ? "Rider assigned" : o.order_type === "pickup" ? "Awaiting collection" : "Unassigned")}</p></div><div><p className="text-xs text-muted-foreground">Rider</p><p className="font-medium">{o.delivery_partner?.name || (d?.provider === "porter" && d.booking_id ? "Porter demo rider" : "—")}</p></div></div>
        {d?.quote != null && <div className="text-sm bg-accent p-3 rounded-md"><b>Simulated provider charge: ₹{d.quote}</b><span className="block text-xs text-muted-foreground">Customer pays · preview only, not added to or collected with the food payment.</span></div>}
        {d?.booking_id && <p className="text-xs text-muted-foreground">Simulated booking {d.booking_id} · live provider GPS unavailable</p>}
        {d?.state === "manual_required" && <p role="alert" className="text-sm text-destructive">Porter {d.scenario === "timeout" ? "timed out" : "could not book"}. Assign a restaurant rider below.</p>}
        {d && <ol className="flex flex-wrap gap-3 text-xs text-muted-foreground" aria-label="Delivery timeline">{d.events.map((e, i) => <li key={`${i}-${e.state}`} className="flex gap-1 items-center"><ArrowRight className="h-3 w-3" />{e.state.replace(/_/g, " ")} · {new Date(e.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</li>)}</ol>}
        {!ended && <div className="flex flex-wrap gap-2">
          {o.order_type === "delivery" && demo && (!d || ["waiting", "manual_required"].includes(d.state)) && !o.delivery_partner && <><Button disabled={busy} size="sm" variant={d?.provider === "own" ? "default" : "outline"} onClick={() => run(() => portalOperations.selectProvider(o.id, "own", scenario))}><Bike className="h-4 w-4 mr-1" />Restaurant rider</Button><Button disabled={busy} size="sm" variant={d?.provider === "porter" ? "default" : "outline"} onClick={() => run(() => portalOperations.selectProvider(o.id, "porter", scenario))}><Truck className="h-4 w-4 mr-1" />Porter (demo)</Button></>}
          {o.order_type === "delivery" && (!d || d.provider === "own" || d.state === "manual_required") && <Button disabled={busy} size="sm" variant="outline" onClick={() => setAssignment(o)}>{o.delivery_partner ? "Reassign rider" : "Assign rider"}</Button>}
          {demo && ["pending", "confirmed", "preparing"].includes(o.status) && <Button disabled={busy} size="sm" onClick={() => run(() => updateOrderStatus(o.id, o.status === "pending" ? "confirmed" : o.status === "confirmed" ? "preparing" : "ready"))}>{o.status === "pending" ? "Accept order" : o.status === "confirmed" ? "Start preparing" : "Mark food ready"}</Button>}
          {demo && d && ["booked", "assigned"].includes(d.state) && (o.kitchen_status || o.status) === "ready" && <Button disabled={busy} size="sm" onClick={() => run(() => portalOperations.startTrip(o.id))}>Rider departed</Button>}
          {(["ready", "out_for_delivery"].includes(o.status) || o.kitchen_status === "ready") && <Button disabled={busy} size="sm" variant="secondary" onClick={() => { setHandover(o); setCode(""); }}><KeyRound className="h-4 w-4 mr-1" />Verify handover code</Button>}
        </div>}
      </article>;
    })}</div>
    {assignment && <AssignPartnerDialog orderId={assignment.id} currentPartnerId={assignment.delivery_partner?.id} open onOpenChange={o => !o && setAssignment(null)} onDone={refresh} />}
    <Dialog open={!!handover} onOpenChange={o => !o && setHandover(null)}><DialogContent><DialogHeader><DialogTitle>Confirm {handover?.order_type === "pickup" ? "collection" : "delivery"}</DialogTitle></DialogHeader><form className="space-y-4" onSubmit={e => { e.preventDefault(); if (handover) run(async () => { await portalOperations.confirmHandover(handover.id, code); setHandover(null); notify.success("Handover confirmed"); }); }}><Label htmlFor="handover-code">Diner’s 4-digit handover code</Label><Input id="handover-code" required pattern="[0-9]{4}" maxLength={4} inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))} /><Button disabled={busy || code.length !== 4} type="submit">Confirm handover</Button></form></DialogContent></Dialog>
  </div>;
}