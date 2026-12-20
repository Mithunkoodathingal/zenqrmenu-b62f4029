import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, CalendarDays, Users, Loader2 } from "lucide-react";
import { portalOperations } from "@live/lib/api/portalOperations";
import type { CateringPackage, CateringEnquiry } from "@live/lib/api/catering";
import { isNotAvailable } from "@live/lib/api/planned";
import { ServerPending } from "@live/components/common/ServerPending";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Textarea } from "@live/components/ui/textarea";
import { Badge } from "@live/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@live/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@live/components/ui/tabs";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@live/components/ui/select";
import { notify } from "@live/lib/notify";

const blank: CateringPackage = { id: 0, restaurant: 0, name: "", description: "", price: 0, pricing: "per_guest", min_guests: 1, serves: 1, items: [] };
export default function CateringManager() {
  const qc = useQueryClient();
  const enquiries = useQuery({ queryKey: ["owner-catering-enquiries"], queryFn: portalOperations.enquiries, retry: false, refetchInterval: 15000 });
  const packages = useQuery({ queryKey: ["owner-catering-packages"], queryFn: portalOperations.packages, retry: false });
  const [editing, setEditing] = useState<CateringPackage | null>(null);
  const [quoting, setQuoting] = useState<CateringEnquiry | null>(null);
  const [quote, setQuote] = useState(""); const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("all");
  const refresh = () => { qc.invalidateQueries({ queryKey: ["owner-catering-enquiries"] }); qc.invalidateQueries({ queryKey: ["owner-catering-packages"] }); };
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true); try { await fn(); refresh(); setEditing(null); setQuoting(null); notify.success("Catering updated"); } catch (e) { notify.error("Could not save", e as Error); } finally { setBusy(false); }
  };
  const error = enquiries.error || packages.error;
  return <div className="space-y-6">
    <header><h1 className="text-2xl font-bold">Catering</h1><p className="text-sm text-muted-foreground">Event enquiries & packages</p></header>
    {isNotAvailable(error) ? <ServerPending feature="Restaurant catering management" endpoint={error.endpoint} /> : error ? <div className="text-destructive">Could not load catering. <Button variant="outline" onClick={refresh}>Retry</Button></div> : null}
    {enquiries.isLoading || packages.isLoading ? <Loader2 className="animate-spin text-primary" /> : <Tabs defaultValue="enquiries">
      <TabsList><TabsTrigger value="enquiries">Enquiries ({enquiries.data?.length ?? 0})</TabsTrigger><TabsTrigger value="packages">Packages</TabsTrigger></TabsList>
      <TabsContent value="enquiries" className="space-y-4 mt-5">
        <Select value={filter} onValueChange={setFilter}><SelectTrigger className="w-48" aria-label="Enquiry status"><SelectValue /></SelectTrigger><SelectContent>{["all", "requested", "quoted", "confirmed", "preparing", "completed", "cancelled"].map(s => <SelectItem key={s} value={s}>{s === "all" ? "All enquiries" : s}</SelectItem>)}</SelectContent></Select>
        {!error && (enquiries.data ?? []).filter(e => filter === "all" || e.status === filter).length === 0 && <p className="py-10 text-muted-foreground text-center">No catering enquiries here yet.</p>}
        {(enquiries.data ?? []).filter(e => filter === "all" || e.status === filter).map(e => <article key={e.id} className="border rounded-lg bg-card p-4 space-y-3">
          <div className="flex flex-wrap gap-2 justify-between"><h2 className="font-semibold">{e.reference} · {e.contact_name}</h2><Badge variant="secondary" className="capitalize">{e.status}</Badge></div>
          <div className="flex flex-wrap gap-4 text-sm"><span className="flex gap-1 items-center"><CalendarDays className="h-4 w-4" />{e.event_date} · {e.event_time}</span><span className="flex gap-1 items-center"><Users className="h-4 w-4" />{e.guest_count} guests</span><span>Estimate ₹{e.estimated_total.toLocaleString("en-IN")}</span>{e.quoted_total != null && <b>Quote ₹{e.quoted_total.toLocaleString("en-IN")}</b>}</div>
          <p className="text-sm text-muted-foreground">{e.venue_address} · {e.contact_phone}</p>{e.special_instructions && <p className="text-sm">{e.special_instructions}</p>}
          <div className="flex flex-wrap gap-2">
            {["requested", "quoted"].includes(e.status) && <Button disabled={busy} size="sm" onClick={() => { setQuoting(e); setQuote(String(e.quoted_total ?? e.estimated_total)); }}>{e.status === "quoted" ? "Revise quote" : "Send quote"}</Button>}
            {(["quoted", "confirmed", "preparing"] as const).includes(e.status as "quoted") && <Button disabled={busy} size="sm" variant="outline" onClick={() => run(() => portalOperations.updateEnquiry(e.id, { status: e.status === "quoted" ? "confirmed" : e.status === "confirmed" ? "preparing" : "completed" }))}>{e.status === "quoted" ? "Confirm booking" : e.status === "confirmed" ? "Start preparing" : "Complete event"}</Button>}
            {!["completed", "cancelled"].includes(e.status) && <Button disabled={busy} size="sm" variant="ghost" onClick={() => { if (window.confirm("Cancel this catering enquiry?")) run(() => portalOperations.updateEnquiry(e.id, { status: "cancelled" })); }}>Cancel</Button>}
          </div>
        </article>)}
      </TabsContent>
      <TabsContent value="packages" className="mt-5 space-y-4"><Button disabled={!!error} onClick={() => setEditing({ ...blank })}><Plus className="h-4 w-4 mr-2" />New package</Button>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{packages.data?.map(p => <article key={p.id} className="border rounded-lg bg-card p-4 space-y-3"><h2 className="font-semibold">{p.name}</h2><p className="text-sm text-muted-foreground">{p.description}</p><p className="font-bold">₹{p.price} <span className="text-sm font-normal text-muted-foreground">/ {p.pricing === "per_guest" ? "guest" : "package"}</span></p><p className="text-xs">{p.pricing === "per_guest" ? `Minimum ${p.min_guests ?? 1} guests` : `Serves ${p.serves ?? 1}`}</p><ul className="text-sm space-y-1">{p.items.map(i => <li key={i}>{i}</li>)}</ul><div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => setEditing(p)}><Pencil className="h-4 w-4 mr-1" />Edit</Button><Button variant="ghost" size="icon" aria-label={`Delete ${p.name}`} disabled={busy} onClick={() => { if (window.confirm(`Delete ${p.name}?`)) run(() => portalOperations.deletePackage(p.id)); }}><Trash2 className="h-4 w-4" /></Button></div></article>)}</div>
      </TabsContent>
    </Tabs>}
    <Dialog open={!!editing} onOpenChange={o => !o && setEditing(null)}><DialogContent className="max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>{editing?.id ? "Edit package" : "New catering package"}</DialogTitle></DialogHeader>{editing && <form className="space-y-3" onSubmit={e => { e.preventDefault(); run(() => portalOperations.savePackage(editing)); }}>
      <div><Label htmlFor="package-name">Package name</Label><Input id="package-name" required value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} /></div>
      <div><Label htmlFor="package-description">Description</Label><Textarea id="package-description" value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} /></div>
      <Select value={editing.pricing} onValueChange={v => setEditing({ ...editing, pricing: v as CateringPackage["pricing"] })}><SelectTrigger aria-label="Pricing unit"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="per_guest">Per guest</SelectItem><SelectItem value="per_package">Per package</SelectItem></SelectContent></Select>
      <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="package-price">Price (₹)</Label><Input id="package-price" type="number" min="1" step="0.01" required value={editing.price || ""} onChange={e => setEditing({ ...editing, price: Number(e.target.value) })} /></div><div><Label htmlFor="package-guests">{editing.pricing === "per_guest" ? "Minimum guests" : "Serves"}</Label><Input id="package-guests" type="number" min="1" required value={(editing.pricing === "per_guest" ? editing.min_guests : editing.serves) ?? 1} onChange={e => setEditing({ ...editing, [editing.pricing === "per_guest" ? "min_guests" : "serves"]: Number(e.target.value) })} /></div></div>
      <div><Label htmlFor="package-items">Inclusions (one per line)</Label><Textarea id="package-items" value={editing.items.join("\n")} onChange={e => setEditing({ ...editing, items: e.target.value.split("\n") })} /></div><Button disabled={busy} type="submit">Save package</Button>
    </form>}</DialogContent></Dialog>
    <Dialog open={!!quoting} onOpenChange={o => !o && setQuoting(null)}><DialogContent><DialogHeader><DialogTitle>Quote for {quoting?.reference}</DialogTitle></DialogHeader><form className="space-y-3" onSubmit={e => { e.preventDefault(); if (quoting) run(() => portalOperations.updateEnquiry(quoting.id, { status: "quoted", quoted_total: Number(quote) })); }}><Label htmlFor="event-quote">Total quote (₹)</Label><Input id="event-quote" required type="number" min="1" step="0.01" value={quote} onChange={e => setQuote(e.target.value)} /><Button type="submit" disabled={busy}>Send quote</Button></form></DialogContent></Dialog>
  </div>;
}