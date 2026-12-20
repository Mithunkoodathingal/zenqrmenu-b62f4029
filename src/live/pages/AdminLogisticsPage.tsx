import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, BadgeIndianRupee, Calculator, ClipboardCheck, Coins, CreditCard, FileBarChart, Landmark, LayoutDashboard, Loader2, LogOut, PlugZap, RotateCcw, Truck, Wallet as WalletIcon } from "lucide-react";
import SEO from "@live/components/SEO";
import BrandMark from "@live/components/BrandMark";
import ThemeToggle from "@live/components/ThemeToggle";
import { Badge } from "@live/components/ui/badge";
import { Button } from "@live/components/ui/button";
import { Card } from "@live/components/ui/card";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Switch } from "@live/components/ui/switch";
import { Textarea } from "@live/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@live/components/ui/dialog";
import { cn } from "@live/lib/utils";
import { notify } from "@live/lib/notify";
import { adminLogisticsApi, logisticsError, STAGE_LABEL, TX_LABEL, type AdminState, type Job, type Pricing, type PricingRule, type RateCard, type Wallet } from "@live/lib/api/logistics";
import { BookingActions, DeliveryTimeline, DemoNote, DriverCard, dt, FinBadge, inr, MoneyCard, MoneyTrail, QuoteKind, ScenarioPanel, StageBadge } from "@live/components/logistics/shared";

const KEY = ["logistics-admin"];
const SESSION = "orbitdine_demo_admin";
const SECTIONS = [
  { key: "overview", label: "Overview", icon: LayoutDashboard }, { key: "porter", label: "Porter setup", icon: PlugZap },
  { key: "central", label: "Central Porter wallet", icon: Landmark }, { key: "pricing", label: "Delivery pricing", icon: BadgeIndianRupee },
  { key: "rates", label: "Rate card estimator", icon: Calculator }, { key: "wallets", label: "Restaurant wallets", icon: WalletIcon },
  { key: "credit", label: "Credit facilities", icon: CreditCard }, { key: "bookings", label: "Bookings & tracking", icon: Truck },
  { key: "settlements", label: "Settlements", icon: ClipboardCheck }, { key: "cod", label: "COD reconciliation", icon: Coins },
  { key: "reports", label: "Reports & audit log", icon: FileBarChart },
] as const;
type Section = (typeof SECTIONS)[number]["key"];

export default function AdminLogisticsPage() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { setSignedIn(sessionStorage.getItem(SESSION) === "1"); }, []);
  if (!signedIn) return <AdminSignIn onIn={() => { sessionStorage.setItem(SESSION, "1"); setSignedIn(true); }} />;
  return <Console onOut={() => { sessionStorage.removeItem(SESSION); setSignedIn(false); }} />;
}

function AdminSignIn({ onIn }: { onIn: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-background p-4">
      <SEO title="OrbitDine Super Admin — Logistics" description="Central logistics, wallets and settlements." canonical="/admin" noindex />
      <Card className="w-full max-w-sm space-y-4 p-6 text-center">
        <BrandMark />
        <h1 className="text-xl font-bold">OrbitDine Super Admin</h1>
        <p className="text-sm text-muted-foreground">Logistics, delivery wallets and financial settlements across every restaurant.</p>
        <Button className="w-full" onClick={onIn}>Continue as demo admin</Button>
        <DemoNote>No real admin account is needed or created.</DemoNote>
      </Card>
    </main>
  );
}

function Console({ onOut }: { onOut: () => void }) {
  const [section, setSection] = useState<Section>(() => (new URLSearchParams(location.search).get("section") as Section) || "overview");
  const go = (s: Section) => { setSection(s); history.replaceState(null, "", `/admin?section=${s}`); };
  const q = useQuery({ queryKey: KEY, queryFn: adminLogisticsApi.state, refetchInterval: 15000 });
  const qc = useQueryClient();
  const refresh = () => { qc.invalidateQueries({ queryKey: KEY }); qc.invalidateQueries({ queryKey: ["logistics-wallet"] }); };
  const run = async (fn: () => Promise<unknown>, msg = "Saved") => { try { const r = await fn(); refresh(); const j = r as Partial<Job>; if (j?.stage === "booking_failed" || j?.stage === "funding_failed" || j?.fin?.transfer === "failed") notify.error(j.failure ?? "The action failed (see status)"); else notify.success(msg); return true; } catch (e) { notify.error(logisticsError(e)); return false; } };
  const s = q.data;
  return (
    <div className="min-h-screen bg-background">
      <SEO title="OrbitDine Super Admin — Logistics" description="Central logistics, wallets and settlements." canonical="/admin" noindex />
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b bg-card px-4 py-2">
        <div className="flex min-w-0 items-center gap-3"><BrandMark /><Badge variant="outline">Super Admin · Logistics</Badge><Badge className="hidden sm:inline-flex">DEMO</Badge></div>
        <div className="flex items-center gap-2"><ThemeToggle /><Button variant="ghost" size="sm" onClick={async () => { if (confirm("Reset all logistics demo data?")) await run(() => adminLogisticsApi.reset(), "Demo data reset"); }}><RotateCcw className="mr-1 h-4 w-4" />Reset demo</Button><Button variant="ghost" size="sm" onClick={onOut}><LogOut className="mr-1 h-4 w-4" />Sign out</Button></div>
      </header>
      <div className="grid md:grid-cols-[230px_minmax(0,1fr)]">
        <nav aria-label="Logistics sections" className="flex gap-1 overflow-x-auto border-b p-2 md:sticky md:top-12 md:h-[calc(100vh-3rem)] md:flex-col md:border-b-0 md:border-r">
          {SECTIONS.map((x) => <button key={x.key} type="button" onClick={() => go(x.key)} aria-current={section === x.key ? "page" : undefined} className={cn("flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-left text-sm", section === x.key ? "bg-primary text-primary-foreground" : "hover:bg-muted")}><x.icon className="h-4 w-4" />{x.label}</button>)}
        </nav>
        <main className="min-w-0 space-y-5 p-4 sm:p-6">
          {q.isLoading && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
          {q.error && <p className="text-destructive">Could not load logistics data. <Button size="sm" variant="outline" onClick={() => q.refetch()}>Retry</Button></p>}
          {s && <>
            <h1 className="text-2xl font-bold">{SECTIONS.find((x) => x.key === section)?.label}</h1>
            <DemoNote />
            {section === "overview" && <Overview s={s} go={go} />}
            {section === "porter" && <PorterSetup s={s} run={run} />}
            {section === "central" && <Central s={s} run={run} />}
            {section === "pricing" && <PricingEditor s={s} run={run} />}
            {section === "rates" && <RateCards s={s} run={run} />}
            {section === "wallets" && <Wallets s={s} run={run} />}
            {section === "credit" && <Credit s={s} run={run} />}
            {section === "bookings" && <Bookings s={s} run={run} />}
            {section === "settlements" && <Settlements s={s} run={run} />}
            {section === "cod" && <Cod s={s} run={run} />}
            {section === "reports" && <Reports s={s} />}
          </>}
        </main>
      </div>
    </div>
  );
}
type P = { s: AdminState; run: (fn: () => Promise<unknown>, msg?: string) => Promise<boolean> };
const rname = (s: AdminState, rid: number) => s.wallets.find((w) => w.restaurant_id === rid)?.name ?? `#${rid}`;

function Overview({ s, go }: { s: AdminState; go: (x: Section) => void }) {
  const o = s.overview;
  return <>
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MoneyCard label="Central Porter balance" value={o.central_balance} tone={o.central_low ? "danger" : "default"} hint={`Minimum ${inr(s.porter.min_balance)}`} />
      <MoneyCard label="Restaurant wallet liabilities" value={o.wallet_liabilities} hint="Available balances owed to restaurants" />
      <MoneyCard label="Reserved funds" value={o.reserved} tone="reserved" />
      <MoneyCard label="Outstanding advances" value={o.outstanding} tone="outstanding" hint="Awaiting customer collection" />
      <MoneyCard label="Credit utilisation" value={o.credit_used} tone="credit" hint={`of ${inr(o.credit_limit)} approved`} />
      <MoneyCard label="Delivery revenue (gross)" value={o.delivery_revenue} />
      <MoneyCard label="Customer delivery collections" value={o.customer_collections} />
      <Card className="border-l-4 border-l-primary p-4"><div className="text-xs text-muted-foreground">Active bookings</div><div className="mt-1 text-2xl font-bold">{o.active_bookings}</div><Button variant="link" className="h-auto p-0 text-xs" onClick={() => go("bookings")}>Open bookings</Button></Card>
    </section>
    <Card className="p-4"><h2 className="mb-2 flex items-center gap-2 font-semibold"><Activity className="h-4 w-4 text-primary" />Operational alerts</h2>{o.alerts.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{o.alerts.map((a) => <li key={a}>{a}</li>)}</ul> : <p className="text-sm text-muted-foreground">All clear.</p>}</Card>
    <ScenarioPanel scenarios={s.scenarios} invalidate={[KEY, ["logistics-wallet"]]} />
  </>;
}

function PorterSetup({ s, run }: P) {
  const [p, setP] = useState(s.porter);
  return <Card className="max-w-2xl space-y-4 p-4">
    <div className="flex flex-wrap items-center gap-2"><Badge>Connected (demo)</Badge><span className="text-sm text-muted-foreground">One central Porter Enterprise account for every restaurant. Restaurants need no Porter credentials.</span></div>
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1"><Label>Environment</Label><Select value={p.environment} onValueChange={(v) => setP({ ...p, environment: v as "sandbox" | "production" })}><SelectTrigger aria-label="Environment"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="sandbox">Sandbox</SelectItem><SelectItem value="production">Production</SelectItem></SelectContent></Select></div>
      <div className="space-y-1"><Label htmlFor="pk">API key</Label><Input id="pk" value={p.api_key_masked} readOnly /></div>
      <div className="space-y-1"><Label htmlFor="cid">Client ID</Label><Input id="cid" value={p.client_id_masked} readOnly /></div>
      <div className="space-y-1"><Label htmlFor="bt">Booking timeout (seconds)</Label><Input id="bt" type="number" value={p.booking_timeout_s} onChange={(e) => setP({ ...p, booking_timeout_s: Number(e.target.value) })} /></div>
      <div className="space-y-1 sm:col-span-2"><Label htmlFor="areas">Service areas (comma separated)</Label><Input id="areas" value={p.service_areas.join(", ")} onChange={(e) => setP({ ...p, service_areas: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} /></div>
      <div className="space-y-1 sm:col-span-2"><Label htmlFor="veh">Vehicle categories</Label><Input id="veh" value={p.vehicles.join(", ")} onChange={(e) => setP({ ...p, vehicles: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} /></div>
    </div>
    <label className="flex items-center gap-3 text-sm"><Switch checked={p.auto_book_on_ready} onCheckedChange={(v) => setP({ ...p, auto_book_on_ready: v })} />Book Porter automatically when a restaurant marks an order READY</label>
    <p className="text-xs text-muted-foreground">Credentials are masked placeholders; real keys will live only on the OrbitDine server.</p>
    <Button onClick={() => run(() => adminLogisticsApi.porter(p), "Porter settings saved")}>Save</Button>
  </Card>;
}

function Central({ s, run }: P) {
  const [amt, setAmt] = useState(""); const [ref, setRef] = useState("");
  const expenses = s.jobs.filter((j) => j.booking?.actual_fare != null);
  return <>
    <div className="grid gap-3 sm:grid-cols-3"><MoneyCard label="Central balance" value={s.porter.central_balance} tone={s.overview.central_low ? "danger" : "default"} /><MoneyCard label="Minimum balance" value={s.porter.min_balance} /><MoneyCard label="Porter expenses to date" value={s.overview.porter_expense} tone="outstanding" /></div>
    {s.overview.central_low && <p role="alert" className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm">Low balance — automated bookings will stop when funds run out.</p>}
    <Card className="grid max-w-xl gap-3 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <div className="space-y-1"><Label htmlFor="ca">Recharge amount (₹)</Label><Input id="ca" inputMode="numeric" value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^\d]/g, ""))} /></div>
      <div className="space-y-1"><Label htmlFor="cr">Reference</Label><Input id="cr" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Porter invoice no." /></div>
      <Button disabled={!Number(amt)} onClick={async () => { if (await run(() => adminLogisticsApi.rechargeCentral(Number(amt), ref), "Central wallet recharged")) { setAmt(""); setRef(""); } }}>Recharge</Button>
    </Card>
    <Table head={["When", "Recharge", "Reference"]} rows={s.porter.recharges.map((r) => [dt(r.at), inr(r.amount), r.reference])} />
    <h2 className="font-semibold">Expenses</h2>
    <Table head={["Order", "Restaurant", "Booking", "Fare"]} rows={expenses.map((j) => [j.order_number, rname(s, j.restaurant_id), j.booking!.id, inr(j.booking!.actual_fare!)])} />
  </>;
}

function RuleFields({ rule, onChange, partial }: { rule: Partial<PricingRule>; onChange: (r: Partial<PricingRule>) => void; partial?: boolean }) {
  const f = (k: keyof PricingRule, label: string, rupee = true) => <div className="space-y-1"><Label className="text-xs">{label}</Label><Input inputMode="decimal" placeholder={partial ? "inherit" : ""} value={rule[k] === undefined ? "" : rupee ? String(Number(rule[k]) / 100) : String(rule[k])} onChange={(e) => { const v = e.target.value; const next = { ...rule }; if (v === "" && partial) delete next[k]; else (next as Record<string, unknown>)[k] = rupee ? Math.round(Number(v) * 100) : Number(v); onChange(next); }} /></div>;
  return <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
    <div className="space-y-1"><Label className="text-xs">Fee type</Label><Select value={rule.mode ?? "inherit"} onValueChange={(v) => { const n = { ...rule }; if (v === "inherit") delete n.mode; else n.mode = v as PricingRule["mode"]; onChange(n); }}><SelectTrigger aria-label="Fee type"><SelectValue /></SelectTrigger><SelectContent>{partial && <SelectItem value="inherit">Inherit</SelectItem>}<SelectItem value="percent">Percentage</SelectItem><SelectItem value="fixed">Fixed</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem></SelectContent></Select></div>
    {f("percent", "Markup %", false)}{f("fixed", "Fixed fee ₹")}{f("min_fee", "Minimum fee ₹")}{f("free_delivery_min_food", "Free delivery above ₹ (0 = off)")}
    <div className="space-y-1"><Label className="text-xs">Promo label</Label><Input value={rule.promo_label ?? ""} onChange={(e) => onChange({ ...rule, promo_label: e.target.value })} /></div>
  </div>;
}
function PricingEditor({ s, run }: P) {
  const [p, setP] = useState<Pricing>(s.pricing);
  const [newCity, setNewCity] = useState(""); const [newRid, setNewRid] = useState("");
  return <div className="space-y-4">
    <Card className="space-y-2 p-4"><h2 className="font-semibold">Global pricing</h2><p className="text-xs text-muted-foreground">Customer delivery charge = Porter fare + OrbitDine service fee.</p><RuleFields rule={p.global} onChange={(r) => setP({ ...p, global: r as PricingRule })} /></Card>
    <Card className="space-y-3 p-4"><h2 className="font-semibold">City pricing</h2>
      {Object.entries(p.city).map(([c, r]) => <div key={c} className="space-y-1 border-t pt-2"><div className="flex justify-between"><span className="font-medium">{c}</span><Button size="sm" variant="ghost" onClick={() => { const n = { ...p.city }; delete n[c]; setP({ ...p, city: n }); }}>Remove</Button></div><RuleFields partial rule={r} onChange={(x) => setP({ ...p, city: { ...p.city, [c]: x } })} /></div>)}
      <div className="flex gap-2"><Input aria-label="New city" placeholder="City" value={newCity} onChange={(e) => setNewCity(e.target.value)} className="max-w-xs" /><Button variant="outline" disabled={!newCity.trim()} onClick={() => { setP({ ...p, city: { ...p.city, [newCity.trim()]: {} } }); setNewCity(""); }}>Add city</Button></div></Card>
    <Card className="space-y-3 p-4"><h2 className="font-semibold">Restaurant overrides</h2>
      {Object.entries(p.restaurant).map(([rid, r]) => <div key={rid} className="space-y-1 border-t pt-2"><div className="flex justify-between"><span className="font-medium">{rname(s, Number(rid))}</span><Button size="sm" variant="ghost" onClick={() => { const n = { ...p.restaurant }; delete n[rid]; setP({ ...p, restaurant: n }); }}>Remove</Button></div><RuleFields partial rule={r} onChange={(x) => setP({ ...p, restaurant: { ...p.restaurant, [rid]: x } })} /></div>)}
      <div className="flex gap-2"><Select value={newRid} onValueChange={setNewRid}><SelectTrigger className="max-w-xs" aria-label="Restaurant"><SelectValue placeholder="Restaurant" /></SelectTrigger><SelectContent>{s.wallets.filter((w) => !p.restaurant[String(w.restaurant_id)]).map((w) => <SelectItem key={w.restaurant_id} value={String(w.restaurant_id)}>{w.name}</SelectItem>)}</SelectContent></Select><Button variant="outline" disabled={!newRid} onClick={() => { setP({ ...p, restaurant: { ...p.restaurant, [newRid]: {} } }); setNewRid(""); }}>Add override</Button></div></Card>
    <Card className="grid gap-3 p-4 sm:grid-cols-2"><h2 className="font-semibold sm:col-span-2">Fare variance</h2>
      <div className="space-y-1"><Label>Who absorbs a final fare above the quote</Label><Select value={p.variance_bearer} onValueChange={(v) => setP({ ...p, variance_bearer: v as Pricing["variance_bearer"] })}><SelectTrigger aria-label="Variance bearer"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="orbitdine">OrbitDine</SelectItem><SelectItem value="restaurant">Restaurant</SelectItem></SelectContent></Select></div>
      <div className="space-y-1"><Label htmlFor="tol">Alert when variance exceeds (%)</Label><Input id="tol" type="number" value={p.variance_tolerance_pct} onChange={(e) => setP({ ...p, variance_tolerance_pct: Number(e.target.value) })} /></div>
      <p className="text-xs text-muted-foreground sm:col-span-2">Customers are never charged more than the delivery charge they approved.</p></Card>
    <Button onClick={() => run(() => adminLogisticsApi.pricing(p), "Pricing saved")}>Save pricing</Button>
  </div>;
}

function RateCards({ s, run }: P) {
  const [cards, setCards] = useState<RateCard[]>(s.rate_cards);
  const [km, setKm] = useState(5);
  const upd = (i: number, patch: Partial<RateCard>) => setCards(cards.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const est = (c: RateCard) => { const n = Math.max(0, Math.min(km, c.slab_from_km) - c.included_km); const sl = Math.max(0, km - Math.max(c.slab_from_km, c.included_km)); const b = c.base_fare + n * c.per_km + sl * c.slab_per_km; return Math.round((b + (b * c.surcharge_pct) / 100) / 100) * 100; };
  const money = (i: number, k: keyof RateCard, label: string) => <div className="space-y-1"><Label className="text-xs">{label}</Label><Input inputMode="decimal" value={String(Number(cards[i]![k]) / 100)} onChange={(e) => upd(i, { [k]: Math.round(Number(e.target.value) * 100) })} /></div>;
  const plain = (i: number, k: keyof RateCard, label: string) => <div className="space-y-1"><Label className="text-xs">{label}</Label><Input inputMode="decimal" value={String(cards[i]![k])} onChange={(e) => upd(i, { [k]: Number(e.target.value) })} /></div>;
  return <div className="space-y-3">
    <p className="text-sm text-muted-foreground">Used when a live Porter quote is unavailable. These prices are always shown to customers as <strong>Estimated</strong>.</p>
    <div className="flex items-center gap-2"><Label htmlFor="kmtest">Test distance (km)</Label><Input id="kmtest" type="number" className="w-24" value={km} onChange={(e) => setKm(Number(e.target.value))} /></div>
    {cards.map((c, i) => <Card key={c.id} className="space-y-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex gap-2"><Input aria-label="City" className="w-36" value={c.city} onChange={(e) => upd(i, { city: e.target.value })} /><Input aria-label="Vehicle" className="w-36" value={c.vehicle} onChange={(e) => upd(i, { vehicle: e.target.value })} /></div><div className="flex items-center gap-3 text-sm"><span>Estimate for {km} km: <strong>{inr(est(c))}</strong></span><label className="flex items-center gap-2"><Switch checked={c.active} onCheckedChange={(v) => upd(i, { active: v })} aria-label="Active" />Active</label><Button size="sm" variant="ghost" onClick={() => setCards(cards.filter((_, j) => j !== i))}>Remove</Button></div></div>
      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">{money(i, "base_fare", "Base fare ₹")}{plain(i, "included_km", "Included km")}{money(i, "per_km", "Per km ₹")}{plain(i, "slab_from_km", "Slab from km")}{money(i, "slab_per_km", "Slab per km ₹")}{plain(i, "surcharge_pct", "Surcharge %")}</div>
    </Card>)}
    <div className="flex gap-2"><Button variant="outline" onClick={() => setCards([...cards, { id: Date.now(), city: "Kozhikode", vehicle: "2 Wheeler", base_fare: 4000, included_km: 2, per_km: 1000, slab_from_km: 8, slab_per_km: 1400, surcharge_pct: 0, active: true }])}>Add rate card</Button><Button onClick={() => run(() => adminLogisticsApi.rateCards(cards), "Rate cards saved")}>Save rate cards</Button></div>
  </div>;
}

function Wallets({ s, run }: P) {
  const [query, setQuery] = useState(""); const [status, setStatus] = useState("all"); const [sel, setSel] = useState<Wallet | null>(null);
  const [amt, setAmt] = useState(""); const [reason, setReason] = useState("");
  const rows = s.wallets.filter((w) => w.name.toLowerCase().includes(query.toLowerCase()) && (status === "all" || w.status === status));
  const current = sel ? s.wallets.find((w) => w.restaurant_id === sel.restaurant_id)! : null;
  return <>
    <div className="flex flex-wrap gap-2"><Input aria-label="Search restaurants" placeholder="Search restaurants" value={query} onChange={(e) => setQuery(e.target.value)} className="max-w-xs" /><Select value={status} onValueChange={setStatus}><SelectTrigger className="w-40" aria-label="Wallet status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All wallets</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="suspended">Suspended</SelectItem></SelectContent></Select></div>
    <Table head={["Restaurant", "Available", "Reserved", "Outstanding", "Credit", "Status", ""]} rows={rows.map((w) => [<span key="n"><span className="font-medium">{w.name}</span><br /><span className="text-xs text-muted-foreground">{w.city} · {w.branches.length} branch(es)</span></span>, <span key="a" className={w.available < w.low_threshold ? "text-destructive" : ""}>{inr(w.available)}</span>, inr(w.reserved), inr(w.outstanding), `${inr(w.credit_used)} / ${inr(w.credit_limit)}`, <Badge key="s" variant={w.status === "active" ? "default" : "destructive"}>{w.status}</Badge>, <Button key="b" size="sm" variant="outline" onClick={() => setSel(w)}>Manage</Button>])} />
    <Dialog open={!!current} onOpenChange={(o) => !o && setSel(null)}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        {current && <>
          <DialogHeader><DialogTitle>{current.name}</DialogTitle></DialogHeader>
          <div className="grid gap-2 sm:grid-cols-3"><MoneyCard label="Available" value={current.available} /><MoneyCard label="Reserved" value={current.reserved} tone="reserved" /><MoneyCard label="Outstanding" value={current.outstanding} tone="outstanding" /></div>
          <div className="grid gap-2 sm:grid-cols-[8rem_1fr]"><div className="space-y-1"><Label htmlFor="adj">Adjust ₹ (+/−)</Label><Input id="adj" value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^\d.-]/g, ""))} /></div><div className="space-y-1"><Label htmlFor="adjr">Reason (required)</Label><Textarea id="adjr" rows={1} value={reason} onChange={(e) => setReason(e.target.value)} /></div></div>
          <DialogFooter className="flex-wrap gap-2">
            <Button variant="outline" disabled={!reason.trim()} onClick={() => run(() => adminLogisticsApi.walletStatus(current.restaurant_id, current.status === "active" ? "suspended" : "active", reason), current.status === "active" ? "Wallet suspended" : "Wallet reactivated").then((ok) => ok && setReason(""))}>{current.status === "active" ? "Suspend wallet" : "Reactivate wallet"}</Button>
            <Button disabled={!reason.trim() || !Number(amt)} onClick={() => run(() => adminLogisticsApi.adjust(current.restaurant_id, Number(amt), reason), "Adjustment recorded").then((ok) => { if (ok) { setAmt(""); setReason(""); } })}>Apply adjustment</Button>
          </DialogFooter>
          <h3 className="font-semibold">Transactions</h3>
          <Table head={["When", "Type", "Details", "Amount", "Available after"]} rows={s.tx.filter((t) => t.restaurant_id === current.restaurant_id).map((t) => [dt(t.at), TX_LABEL[t.type], t.note, inr(t.amount, { sign: true }), inr(t.available_after)])} />
        </>}
      </DialogContent>
    </Dialog>
  </>;
}

function Credit({ s, run }: P) {
  const [limits, setLimits] = useState<Record<number, { limit: string; expiry: string }>>({});
  const get = (rid: number, w: Wallet) => limits[rid] ?? { limit: String(w.credit_limit / 100), expiry: w.credit_expiry?.slice(0, 10) ?? "" };
  return <>
    <h2 className="font-semibold">Applications</h2>
    <div className="space-y-2">{s.credit_apps.length === 0 && <p className="text-sm text-muted-foreground">No applications.</p>}{s.credit_apps.map((a) => <AppRow key={a.id} a={a} name={rname(s, a.restaurant_id)} run={run} />)}</div>
    <h2 className="font-semibold">Credit limits</h2>
    <div className="space-y-2">{s.wallets.map((w) => { const v = get(w.restaurant_id, w); return <Card key={w.restaurant_id} className="grid gap-2 p-3 sm:grid-cols-[minmax(0,1fr)_8rem_10rem_auto] sm:items-end">
      <div className="min-w-0"><p className="font-medium">{w.name}</p><p className="text-xs text-muted-foreground">Used {inr(w.credit_used)} · {w.credit_status}</p></div>
      <div className="space-y-1"><Label className="text-xs" htmlFor={`l${w.restaurant_id}`}>Limit ₹</Label><Input id={`l${w.restaurant_id}`} value={v.limit} onChange={(e) => setLimits({ ...limits, [w.restaurant_id]: { ...v, limit: e.target.value.replace(/[^\d]/g, "") } })} /></div>
      <div className="space-y-1"><Label className="text-xs" htmlFor={`e${w.restaurant_id}`}>Expiry</Label><Input id={`e${w.restaurant_id}`} type="date" value={v.expiry} onChange={(e) => setLimits({ ...limits, [w.restaurant_id]: { ...v, expiry: e.target.value } })} /></div>
      <div className="flex gap-1"><Button size="sm" onClick={() => run(() => adminLogisticsApi.credit(w.restaurant_id, Number(v.limit), v.expiry ? new Date(v.expiry).toISOString() : null, "active"), "Credit limit saved")}>Save</Button>{w.credit_status === "active" && <Button size="sm" variant="outline" onClick={() => run(() => adminLogisticsApi.credit(w.restaurant_id, w.credit_limit / 100, w.credit_expiry, "suspended"), "Credit suspended")}>Suspend</Button>}</div>
    </Card>; })}</div>
  </>;
}
function AppRow({ a, name, run }: { a: AdminState["credit_apps"][number]; name: string; run: P["run"] }) {
  const [limit, setLimit] = useState(String(a.amount / 100)); const [expiry, setExpiry] = useState(""); const [note, setNote] = useState("");
  return <Card className="space-y-2 p-3">
    <div className="flex flex-wrap justify-between gap-2"><span><span className="font-medium">{name}</span> requested {inr(a.amount)} · {dt(a.at)}</span><Badge variant={a.status === "rejected" ? "destructive" : a.status === "approved" ? "default" : "outline"}>{a.status}{a.approved_limit ? ` · ${inr(a.approved_limit)}` : ""}</Badge></div>
    <p className="text-sm text-muted-foreground">{a.reason}</p>
    {a.status === "pending" && <div className="grid gap-2 sm:grid-cols-[8rem_10rem_minmax(0,1fr)_auto] sm:items-end">
      <div className="space-y-1"><Label className="text-xs" htmlFor={`al${a.id}`}>Approve limit ₹</Label><Input id={`al${a.id}`} value={limit} onChange={(e) => setLimit(e.target.value.replace(/[^\d]/g, ""))} /></div>
      <div className="space-y-1"><Label className="text-xs" htmlFor={`ae${a.id}`}>Expiry</Label><Input id={`ae${a.id}`} type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} /></div>
      <div className="space-y-1"><Label className="text-xs" htmlFor={`an${a.id}`}>Note</Label><Input id={`an${a.id}`} value={note} onChange={(e) => setNote(e.target.value)} /></div>
      <div className="flex gap-1"><Button size="sm" onClick={() => run(() => adminLogisticsApi.decideCredit(a.id, "approved", { limit: Number(limit), ...(expiry ? { expiry: new Date(expiry).toISOString() } : {}), note }), "Credit approved")}>Approve</Button><Button size="sm" variant="outline" onClick={() => run(() => adminLogisticsApi.decideCredit(a.id, "rejected", { note }), "Application rejected")}>Reject</Button></div>
    </div>}
  </Card>;
}

function JobFilters({ s, children }: { s: AdminState; children: (jobs: Job[]) => React.ReactNode }) {
  const [query, setQuery] = useState(""); const [rid, setRid] = useState("all"); const [stage, setStage] = useState("all");
  const jobs = useMemo(() => s.jobs.filter((j) => (rid === "all" || String(j.restaurant_id) === rid) && (stage === "all" || j.stage === stage) && `${j.order_number} ${j.customer_name}`.toLowerCase().includes(query.toLowerCase())), [s.jobs, rid, stage, query]);
  return <>
    <div className="flex flex-wrap gap-2"><Input aria-label="Search orders" placeholder="Order or customer" value={query} onChange={(e) => setQuery(e.target.value)} className="max-w-xs" />
      <Select value={rid} onValueChange={setRid}><SelectTrigger className="w-56" aria-label="Restaurant filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All restaurants</SelectItem>{s.wallets.map((w) => <SelectItem key={w.restaurant_id} value={String(w.restaurant_id)}>{w.name}</SelectItem>)}</SelectContent></Select>
      <Select value={stage} onValueChange={setStage}><SelectTrigger className="w-48" aria-label="Status filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{Object.entries(STAGE_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select></div>
    {jobs.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No matching deliveries.</p> : children(jobs)}
  </>;
}
function Bookings({ s, run }: P) {
  const [open, setOpen] = useState<number | null>(null);
  return <JobFilters s={s}>{(jobs) => <div className="space-y-2">{jobs.map((j) => <Card key={j.order_id} className="p-3">
    <button type="button" aria-expanded={open === j.order_id} onClick={() => setOpen(open === j.order_id ? null : j.order_id)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-left">
      <span className="min-w-0"><span className="font-semibold">{j.order_number}</span> <span className="text-sm text-muted-foreground">· {rname(s, j.restaurant_id)} · {j.customer_name}{j.booking ? ` · ${j.booking.driver}` : ""}</span></span><StageBadge stage={j.stage} />
    </button>
    {open === j.order_id && <div className="mt-3 grid gap-4 border-t pt-3 lg:grid-cols-2"><div className="space-y-3"><DeliveryTimeline stage={j.stage} history={j.history} /><DriverCard j={j} /><BookingActions admin j={j} run={(a, b) => run(() => adminLogisticsApi.orderAction(j.order_id, a, b), "Delivery updated")} /></div><div className="space-y-2"><div className="flex justify-between"><h3 className="text-sm font-semibold">Money trail</h3><QuoteKind kind={j.quote_kind} /></div><MoneyTrail j={j} /></div></div>}
  </Card>)}</div>}</JobFilters>;
}
function Settlements({ s, run }: P) {
  return <JobFilters s={s}>{(jobs) => <Table head={["Order", "Restaurant", "Payment", "Delivery charge", "Advance", "Transfer", "Reimbursement", "Revenue", "Gateway fee (est.)", ""]}
    rows={jobs.filter((j) => j.payment_method === "online").map((j) => [j.order_number, rname(s, j.restaurant_id), <FinBadge key="p" status={j.fin.payment} />, inr(j.customer_charge), inr(j.advance), <FinBadge key="t" status={j.fin.transfer} />, <FinBadge key="r" status={j.fin.reimbursement} />, j.fin.revenue != null ? inr(j.fin.revenue) : "—", inr(Math.round((j.food_total + j.customer_charge) * 0.02)),
      <span key="a" className="flex gap-1">{(j.fin.transfer === "transfer_pending" || j.fin.transfer === "failed") && <Button size="sm" variant="outline" onClick={() => run(() => adminLogisticsApi.orderAction(j.order_id, "transfer"), "Transfer created — not yet settled")}>Create transfer</Button>}{j.fin.transfer === "transfer_created" && <Button size="sm" onClick={() => run(() => adminLogisticsApi.orderAction(j.order_id, "settle"), "Settlement completed")}>Mark settled</Button>}</span>])} />}</JobFilters>;
}
function Cod({ s, run }: P) {
  const [amt, setAmt] = useState<Record<number, string>>({});
  const rows = s.jobs.filter((j) => j.cod);
  return <>
    <div className="grid gap-3 sm:grid-cols-3"><MoneyCard label="Cash collected" value={rows.reduce((t, j) => t + j.cod!.collected, 0)} /><MoneyCard label="Delivery amount due to OrbitDine" value={rows.reduce((t, j) => t + j.cod!.due_to_orbitdine - j.cod!.settled, 0)} tone="outstanding" /><MoneyCard label="Collection shortfall" value={rows.reduce((t, j) => t + j.cod!.expected - j.cod!.collected, 0)} tone="danger" /></div>
    <p className="text-xs text-muted-foreground">A restaurant's advance is reimbursed only after the cash delivery amount is settled with OrbitDine.</p>
    <Table head={["Order", "Restaurant", "Collected by", "Expected", "Collected", "Due / settled", "Status", ""]} rows={rows.map((j) => { const left = j.cod!.due_to_orbitdine - j.cod!.settled; return [j.order_number, rname(s, j.restaurant_id), j.cod!.collected_by, inr(j.cod!.expected), inr(j.cod!.collected), `${inr(j.cod!.due_to_orbitdine)} / ${inr(j.cod!.settled)}`, <FinBadge key="s" status={j.cod!.status} />,
      left > 0 ? <span key="a" className="flex gap-1"><Input aria-label={`Settle amount for ${j.order_number}`} className="h-8 w-20" placeholder={String(left / 100)} value={amt[j.order_id] ?? ""} onChange={(e) => setAmt({ ...amt, [j.order_id]: e.target.value.replace(/[^\d.]/g, "") })} /><Button size="sm" onClick={() => run(() => adminLogisticsApi.orderAction(j.order_id, "cod-settle", { amount: Number(amt[j.order_id] || left / 100) }), "COD settlement recorded")}>Record</Button></span> : "Settled"]; })} />
  </>;
}
function Reports({ s }: { s: AdminState }) {
  const [kind, setKind] = useState("all");
  const tx = s.tx.filter((t) => kind === "all" || t.type === kind);
  const unreconciled = s.jobs.filter((j) => j.stage === "delivered" && j.fin.reimbursement !== "reconciled");
  const csv = () => { const lines = [["when", "restaurant", "type", "amount_inr", "note"], ...s.tx.map((t) => [t.at, rname(s, t.restaurant_id), t.type, (t.amount / 100).toFixed(2), t.note.replace(/,/g, " ")])].map((r) => r.join(",")).join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([lines], { type: "text/csv" })); a.download = "orbitdine-wallet-transactions-demo.csv"; a.click(); };
  return <>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><MoneyCard label="Provider (Porter) expenses" value={s.overview.porter_expense} tone="outstanding" /><MoneyCard label="Delivery revenue" value={s.overview.delivery_revenue} /><MoneyCard label="Credit exposure" value={s.overview.credit_used} tone="credit" hint={`of ${inr(s.overview.credit_limit)} approved`} /><MoneyCard label="Unreconciled deliveries" value={unreconciled.reduce((t, j) => t + j.advance, 0)} tone="danger" hint={`${unreconciled.length} order(s)`} /></div>
    <h2 className="font-semibold">Failed transactions</h2>
    <Table head={["When", "Kind", "Details", "Amount"]} rows={s.failed_tx.map((f) => [dt(f.at), f.kind, f.detail, inr(f.amount)])} />
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Wallet transactions</h2><div className="flex gap-2"><Select value={kind} onValueChange={setKind}><SelectTrigger className="w-52" aria-label="Transaction type"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All types</SelectItem>{Object.entries(TX_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select><Button variant="outline" onClick={csv}>Export CSV</Button></div></div>
    <Table head={["When", "Restaurant", "Type", "Details", "Amount"]} rows={tx.map((t) => [dt(t.at), rname(s, t.restaurant_id), TX_LABEL[t.type], t.note, inr(t.amount, { sign: true })])} />
    <h2 className="font-semibold">Audit log</h2>
    <Table head={["When", "Actor", "Action", "Details"]} rows={s.audit.map((a) => [dt(a.at), a.actor, a.action.replace(/_/g, " "), a.detail])} />
  </>;
}

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  if (!rows.length) return <p className="py-4 text-sm text-muted-foreground">Nothing to show.</p>;
  return <Card className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm"><thead className="bg-muted/50 text-left text-xs text-muted-foreground"><tr>{head.map((h, i) => <th key={i} className="p-2">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i} className="border-t align-middle">{r.map((c, j) => <td key={j} className="p-2">{c}</td>)}</tr>)}</tbody></table></Card>;
}
