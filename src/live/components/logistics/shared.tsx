import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Circle, FlaskConical, Phone, Truck, XCircle } from "lucide-react";
import { Badge } from "@live/components/ui/badge";
import { Button } from "@live/components/ui/button";
import { Card } from "@live/components/ui/card";
import { Progress } from "@live/components/ui/progress";
import { Switch } from "@live/components/ui/switch";
import { cn } from "@live/lib/utils";
import { notify } from "@live/lib/notify";
import { adminLogisticsApi, FIN_LABEL, HAPPY_PATH, inr, logisticsError, SCENARIOS, STAGE_LABEL, type Job, type ScenarioKey } from "@live/lib/api/logistics";

export { inr };
export const dt = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function DemoNote({ children }: { children?: ReactNode }) {
  return <p className="flex items-start gap-2 rounded-md border border-primary/40 bg-primary/10 p-3 text-xs"><FlaskConical className="h-4 w-4 shrink-0 text-primary" /><span><strong>DEMO data.</strong> {children ?? "Porter and Razorpay are not connected; every booking, payment and settlement here is simulated."}</span></p>;
}

export function MoneyCard({ label, value, hint, tone = "default", icon }: { label: string; value: number; hint?: string; tone?: "default" | "reserved" | "outstanding" | "credit" | "danger"; icon?: ReactNode }) {
  const tones = { default: "border-l-primary", reserved: "border-l-amber-500", outstanding: "border-l-sky-600", credit: "border-l-violet-500", danger: "border-l-destructive" } as const;
  return (
    <Card className={cn("border-l-4 p-4", tones[tone])}>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">{icon}{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums">{inr(value)}</div>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}

const STAGE_TONE: Partial<Record<Job["stage"], string>> = { delivered: "bg-primary text-primary-foreground", booking_failed: "bg-destructive text-destructive-foreground", funding_failed: "bg-destructive text-destructive-foreground", payment_failed: "bg-destructive text-destructive-foreground", customer_cancelled: "bg-muted text-foreground", porter_cancelled: "bg-muted text-foreground", manual_delivery: "bg-secondary text-secondary-foreground" };
export function StageBadge({ stage }: { stage: Job["stage"] }) {
  return <Badge variant="outline" className={cn("whitespace-nowrap border-0", STAGE_TONE[stage] ?? "bg-accent text-accent-foreground")}>{STAGE_LABEL[stage]}</Badge>;
}
export function FinBadge({ status }: { status: string }) {
  const bad = ["failed", "disputed"].includes(status); const good = ["reconciled", "settlement_completed", "payment_captured"].includes(status);
  return <Badge variant={bad ? "destructive" : good ? "default" : "outline"} className="whitespace-nowrap">{FIN_LABEL[status] ?? status}</Badge>;
}
export const QuoteKind = ({ kind }: { kind: "live" | "estimated" }) => kind === "live"
  ? <Badge className="whitespace-nowrap">Live demo quote</Badge>
  : <Badge variant="outline" className="whitespace-nowrap border-amber-500 text-amber-700 dark:text-amber-400">Estimated · rate card</Badge>;

export function DeliveryTimeline({ stage, history }: { stage: Job["stage"]; history: { stage: Job["stage"]; at: string; note?: string }[] }) {
  const reached = new Set(history.map((h) => h.stage));
  const off = !HAPPY_PATH.includes(stage);
  return (
    <ol className="space-y-2">
      {HAPPY_PATH.map((s) => {
        const h = [...history].reverse().find((x) => x.stage === s);
        return <li key={s} className="flex items-start gap-2 text-sm">{reached.has(s) ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />}<span className={cn(!reached.has(s) && "text-muted-foreground")}>{STAGE_LABEL[s]}{h && <span className="ml-2 text-xs text-muted-foreground">{dt(h.at)}{h.note ? ` · ${h.note}` : ""}</span>}</span></li>;
      })}
      {off && <li className="flex items-start gap-2 text-sm font-medium text-destructive"><XCircle className="mt-0.5 h-4 w-4 shrink-0" />{STAGE_LABEL[stage]}{history[history.length - 1]?.note ? ` — ${history[history.length - 1]!.note}` : ""}</li>}
    </ol>
  );
}

export function DriverCard({ j }: { j: Job }) {
  const b = j.booking;
  if (!b || ["failed", "cancelled"].includes(b.status)) return null;
  return (
    <div className="space-y-2 rounded-md border p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="flex items-center gap-2 font-medium"><Truck className="h-4 w-4 text-primary" />{b.driver} · {b.vehicle} · {b.plate}</span><span className="text-xs text-muted-foreground">Booking {b.id}</span></div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground"><Phone className="h-3 w-3" />{b.phone}{b.status !== "delivered" && ` · ETA ~${b.eta_min} min`}</div>
      <Progress value={b.progress} aria-label="Trip progress" />
      <p className="text-xs text-muted-foreground">Live GPS map appears here once Porter tracking is connected (simulated progress in the demo).</p>
    </div>
  );
}

/** Order-level money trail: every financial event and its own status. */
export function MoneyTrail({ j }: { j: Job }) {
  const b = j.booking;
  const rows: [string, ReactNode, ReactNode?][] = [
    [`Porter quote (${j.quote_kind === "live" ? "live" : "estimated"})`, inr(j.porter_quote)],
    ["Customer delivery charge", inr(j.customer_charge), <FinBadge key="p" status={j.fin.payment} />],
    ["Restaurant advance", inr(j.advance || (b && b.status !== "cancelled" ? b.quoted_fare : 0))],
    ["Actual Porter expense", b?.actual_fare != null ? inr(b.actual_fare) : "—", j.fin.variance ? <Badge key="v" variant="outline" className="border-amber-500">Variance {inr(j.fin.variance, { sign: true })}</Badge> : undefined],
    ["Customer delivery collection", j.stage === "delivered" ? inr(j.customer_charge) : "—", j.payment_method === "online" ? <FinBadge key="t" status={j.fin.transfer} /> : j.cod ? <FinBadge key="c" status={j.cod.status} /> : undefined],
    ["Restaurant advance reimbursement", j.fin.reimbursed ? inr(j.fin.reimbursed) : "—", <FinBadge key="r" status={j.fin.reimbursement} />],
    ["OrbitDine gross service revenue", j.fin.revenue != null ? inr(j.fin.revenue) : "—"],
  ];
  if (j.cod) rows.push([`Cash collected by ${j.cod.collected_by}`, `${inr(j.cod.collected)} of ${inr(j.cod.expected)}`], ["Delivery amount due to OrbitDine", `${inr(j.cod.settled)} settled of ${inr(j.cod.due_to_orbitdine)}`]);
  if (j.fin.refunded) rows.push(["Refunded to customer", inr(j.fin.refunded), <FinBadge key="rf" status="refunded" />]);
  if (b?.cancel_charge) rows.push(["Porter cancellation charge", inr(b.cancel_charge)]);
  return <dl className="divide-y text-sm">{rows.map(([k, v, s]) => <div key={k} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-1.5 sm:grid-cols-[minmax(0,1fr)_auto_9rem]"><dt className="min-w-0 text-muted-foreground">{k}</dt><dd className="text-right font-medium tabular-nums">{v}</dd><dd className="col-span-2 text-right sm:col-span-1">{s}</dd></div>)}</dl>;
}

export function ScenarioPanel({ scenarios, invalidate }: { scenarios: Record<ScenarioKey, boolean>; invalidate: string[][] }) {
  const qc = useQueryClient();
  const toggle = async (k: ScenarioKey, v: boolean) => {
    try { await adminLogisticsApi.scenarios({ [k]: v }); invalidate.forEach((key) => qc.invalidateQueries({ queryKey: key })); notify.success(v ? "Scenario on" : "Scenario off"); }
    catch (e) { notify.error(logisticsError(e)); }
  };
  return (
    <Card className="space-y-3 p-4">
      <div><h3 className="font-semibold">Demo scenarios</h3><p className="text-xs text-muted-foreground">Force a failure case to show how OrbitDine handles it. Switch it off to return to normal.</p></div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {SCENARIOS.map((s) => {
          const flag = s.key in scenarios ? (s.key as ScenarioKey) : null;
          return <li key={s.key} className="flex items-start justify-between gap-3 rounded-md border p-2 text-sm"><div className="min-w-0"><p className="font-medium">{s.label}</p><p className="text-xs text-muted-foreground">{s.how}</p></div>{flag ? <Switch aria-label={s.label} checked={scenarios[flag]} onCheckedChange={(v) => toggle(flag, v)} /> : <Badge variant="outline" className="shrink-0">Action</Badge>}</li>;
        })}
      </ul>
    </Card>
  );
}

/** Booking controls shared by restaurant and admin screens. */
export function BookingActions({ j, run, admin }: { j: Job; run: (action: "ready" | "advance" | "manual" | "cancel", body?: Record<string, unknown>) => void; admin?: boolean }) {
  const b = j.booking; const live = b && ["assigned", "picked_up", "in_transit"].includes(b.status);
  const canReady = ["order_confirmed", "preparing", "ready", "booking_failed", "funding_failed", "porter_cancelled"].includes(j.stage);
  const canManual = !live && !["delivered", "customer_cancelled", "manual_delivery", "payment_failed"].includes(j.stage);
  const canCancel = !["delivered", "customer_cancelled", "manual_delivery", "payment_failed"].includes(j.stage);
  return (
    <div className="flex flex-wrap gap-2">
      {canReady && <Button size="sm" onClick={() => run("ready")}>{j.stage === "order_confirmed" || j.stage === "preparing" ? "Mark READY & book Porter" : "Retry Porter booking"}</Button>}
      {live && <Button size="sm" variant="secondary" onClick={() => run("advance")}>Simulate next Porter update</Button>}
      {canManual && <Button size="sm" variant="outline" onClick={() => run("manual")}>Use own rider</Button>}
      {canCancel && <Button size="sm" variant="outline" onClick={() => run("cancel", { by: "customer" })}>Cancel (customer)</Button>}
      {(admin || live) && live && <Button size="sm" variant="outline" onClick={() => run("cancel", { by: "porter" })}>Cancel (Porter)</Button>}
    </div>
  );
}
