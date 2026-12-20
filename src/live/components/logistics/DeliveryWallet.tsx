import { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Landmark, Loader2, Lock, Wallet as WalletIcon } from "lucide-react";
import { Badge } from "@live/components/ui/badge";
import { Button } from "@live/components/ui/button";
import { Card } from "@live/components/ui/card";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Textarea } from "@live/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@live/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@live/components/ui/tabs";
import { notify } from "@live/lib/notify";
import { adminLogisticsApi, logisticsApi, logisticsError, TX_LABEL, type Job } from "@live/lib/api/logistics";
import { BookingActions, DeliveryTimeline, DemoNote, DriverCard, dt, inr, MoneyCard, MoneyTrail, QuoteKind, ScenarioPanel, StageBadge } from "./shared";

const KEY = ["logistics-wallet"];

export default function DeliveryWallet({ role }: { role?: string }) {
  const canManage = !role || role === "owner";
  const qc = useQueryClient();
  const q = useQuery({ queryKey: KEY, queryFn: logisticsApi.wallet, refetchInterval: 15000 });
  const sc = useQuery({ queryKey: ["logistics-admin"], queryFn: adminLogisticsApi.state, enabled: canManage });
  const [open, setOpen] = useState<number | null>(null);
  const refresh = () => { qc.invalidateQueries({ queryKey: KEY }); qc.invalidateQueries({ queryKey: ["logistics-admin"] }); };
  const act = async (orderId: number, action: "ready" | "advance" | "manual" | "cancel", body?: Record<string, unknown>) => {
    try { const j = await logisticsApi.orderAction(orderId, action, body); refresh(); if (j.stage === "booking_failed" || j.stage === "funding_failed") notify.error(j.failure ?? "Booking failed"); else notify.success("Delivery updated"); }
    catch (e) { notify.error(logisticsError(e)); }
  };
  if (q.isLoading) return <Loader2 className="h-6 w-6 animate-spin text-primary" />;
  if (q.error || !q.data) return <p className="text-destructive">The delivery wallet could not load. <Button variant="outline" size="sm" onClick={() => q.refetch()}>Retry</Button></p>;
  const { wallet: w, tx, jobs, credit_apps } = q.data;
  const pendingApp = credit_apps.find((a) => a.status === "pending");
  const low = w.available < w.low_threshold;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Delivery Wallet</h1><p className="text-sm text-muted-foreground">Funds Porter deliveries booked by OrbitDine. Customer delivery collections pay your advances back.</p></div>
        {w.status === "suspended" ? <Badge variant="destructive">Wallet suspended</Badge> : <Badge>Prepaid wallet · {w.city}</Badge>}
      </header>
      <DemoNote />
      {low && w.status === "active" && <p role="alert" className="flex items-center gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm"><AlertTriangle className="h-4 w-4 text-destructive" />Low balance: {inr(w.available)} available (alert below {inr(w.low_threshold)}). Recharge so READY orders can be booked automatically.</p>}
      {w.status === "suspended" && <p role="alert" className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm">OrbitDine has suspended this wallet. New Porter bookings are paused; you can still deliver with your own riders.</p>}

      <section aria-label="Balances" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <MoneyCard label="Available balance" value={w.available} hint="Free to fund new bookings" icon={<WalletIcon className="h-3.5 w-3.5" />} tone={low ? "danger" : "default"} />
        <MoneyCard label="Reserved balance" value={w.reserved} hint="Held for bookings being placed" tone="reserved" icon={<Lock className="h-3.5 w-3.5" />} />
        <MoneyCard label="Outstanding advances" value={w.outstanding} hint="Paid to Porter, awaiting customer collection" tone="outstanding" icon={<Landmark className="h-3.5 w-3.5" />} />
        <MoneyCard label="Approved credit limit" value={w.credit_limit} hint={w.credit_status === "active" ? (w.credit_expiry ? `Valid until ${new Date(w.credit_expiry).toLocaleDateString("en-IN")}` : "No expiry") : w.credit_status === "none" ? "No credit facility" : `Credit ${w.credit_status}`} tone="credit" />
        <MoneyCard label="Utilised credit" value={w.credit_used} tone="credit" hint="Repaid first from recharges and reimbursements" />
        <MoneyCard label="Remaining credit" value={w.credit_remaining} tone="credit" />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {canManage ? <RechargeCard onDone={refresh} disabled={w.status === "suspended"} /> : <Card className="p-4 text-sm text-muted-foreground">Recharges and credit requests are handled by the restaurant owner.</Card>}
        {canManage && <CreditCard limit={w.credit_limit} status={w.credit_status} pending={!!pendingApp} apps={credit_apps} onDone={refresh} />}
      </div>

      <Tabs defaultValue="deliveries">
        <TabsList className="flex h-auto flex-wrap justify-start">
          <TabsTrigger value="deliveries">Porter deliveries ({jobs.length})</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="expenses">Order-wise expenses</TabsTrigger>
          <TabsTrigger value="reimbursements">Reimbursements</TabsTrigger>
        </TabsList>
        <TabsContent value="deliveries" className="space-y-2">
          {jobs.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No OrbitDine deliveries yet. Delivery orders placed by diners appear here.</p>}
          {jobs.map((j) => <JobRow key={j.order_id} j={j} open={open === j.order_id} toggle={() => setOpen(open === j.order_id ? null : j.order_id)} run={(a, b) => act(j.order_id, a, b)} />)}
        </TabsContent>
        <TabsContent value="transactions"><TxTable rows={tx} /></TabsContent>
        <TabsContent value="expenses"><ExpenseTable jobs={jobs} /></TabsContent>
        <TabsContent value="reimbursements"><TxTable rows={tx.filter((t) => t.type === "customer_reimbursement" || t.type === "credit_repayment")} /></TabsContent>
      </Tabs>
      {canManage && sc.data && <ScenarioPanel scenarios={sc.data.scenarios} invalidate={[KEY, ["logistics-admin"]]} />}
    </div>
  );
}

function JobRow({ j, open, toggle, run }: { j: Job; open: boolean; toggle: () => void; run: (a: "ready" | "advance" | "manual" | "cancel", b?: Record<string, unknown>) => void }) {
  return (
    <Card className="p-3">
      <button type="button" onClick={toggle} aria-expanded={open} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-left sm:flex sm:flex-wrap sm:justify-between">
        <span className="min-w-0"><span className="font-semibold">{j.order_number}</span> <span className="text-sm text-muted-foreground">· {j.customer_name} · {j.payment_method === "online" ? "Paid online" : "Cash on delivery"}</span></span>
        <span className="flex flex-wrap items-center justify-end gap-2"><span className="text-sm tabular-nums">{inr(j.customer_charge)}</span><StageBadge stage={j.stage} /></span>
      </button>
      {open && (
        <div className="mt-3 grid gap-4 border-t pt-3 lg:grid-cols-2">
          <div className="space-y-3"><DeliveryTimeline stage={j.stage} history={j.history} /><DriverCard j={j} /><BookingActions j={j} run={run} /></div>
          <div className="space-y-2"><div className="flex items-center justify-between"><h4 className="text-sm font-semibold">Money trail</h4><QuoteKind kind={j.quote_kind} /></div><MoneyTrail j={j} /></div>
        </div>
      )}
    </Card>
  );
}

function TxTable({ rows }: { rows: { id: number; type: keyof typeof TX_LABEL; amount: number; available_after: number; note: string; at: string }[] }) {
  if (!rows.length) return <p className="py-6 text-center text-sm text-muted-foreground">Nothing here yet.</p>;
  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-sm"><thead className="bg-muted/50 text-left text-xs text-muted-foreground"><tr><th className="p-2">When</th><th className="p-2">Type</th><th className="p-2">Details</th><th className="p-2 text-right">Amount</th><th className="p-2 text-right">Available after</th></tr></thead>
        <tbody>{rows.map((t) => <tr key={t.id} className="border-t"><td className="p-2 whitespace-nowrap">{dt(t.at)}</td><td className="p-2"><Badge variant="outline">{TX_LABEL[t.type]}</Badge></td><td className="p-2">{t.note}</td><td className={`p-2 text-right tabular-nums ${t.amount < 0 ? "text-destructive" : ""}`}>{inr(t.amount, { sign: true })}</td><td className="p-2 text-right tabular-nums">{inr(t.available_after)}</td></tr>)}</tbody></table>
    </Card>
  );
}

function ExpenseTable({ jobs }: { jobs: Job[] }) {
  const rows = jobs.filter((j) => j.booking);
  const total = rows.reduce((s, j) => s + (j.booking?.actual_fare ?? j.booking?.quoted_fare ?? 0), 0);
  if (!rows.length) return <p className="py-6 text-center text-sm text-muted-foreground">No Porter expenses yet.</p>;
  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-sm"><thead className="bg-muted/50 text-left text-xs text-muted-foreground"><tr><th className="p-2">Order</th><th className="p-2">Booking</th><th className="p-2 text-right">Quoted</th><th className="p-2 text-right">Final</th><th className="p-2 text-right">Customer paid</th><th className="p-2">Status</th></tr></thead>
        <tbody>{rows.map((j) => <tr key={j.order_id} className="border-t"><td className="p-2">{j.order_number}</td><td className="p-2 text-xs">{j.booking!.id}</td><td className="p-2 text-right tabular-nums">{inr(j.booking!.quoted_fare)}</td><td className="p-2 text-right tabular-nums">{j.booking!.actual_fare != null ? inr(j.booking!.actual_fare) : "—"}</td><td className="p-2 text-right tabular-nums">{inr(j.customer_charge)}</td><td className="p-2"><StageBadge stage={j.stage} /></td></tr>)}
          <tr className="border-t font-semibold"><td className="p-2" colSpan={3}>Total Porter cost</td><td className="p-2 text-right tabular-nums">{inr(total)}</td><td colSpan={2} /></tr></tbody></table>
    </Card>
  );
}

const SUGGESTED = [1000, 2500, 5000];
function RechargeCard({ onDone, disabled }: { onDone: () => void; disabled: boolean }) {
  const [amount, setAmount] = useState(2500); const [custom, setCustom] = useState(""); const [confirm, setConfirm] = useState(false); const [busy, setBusy] = useState(false);
  const key = useRef(`${Date.now()}`);
  const value = custom ? Number(custom) : amount;
  const pay = async () => {
    setBusy(true);
    try { await logisticsApi.recharge(value, key.current); notify.success(`Demo payment done — ${inr(value * 100)} added. No money was charged.`); key.current = `${Date.now()}`; setConfirm(false); setCustom(""); onDone(); }
    catch (e) { notify.error(logisticsError(e)); }
    finally { setBusy(false); }
  };
  return (
    <Card className="space-y-3 p-4">
      <h3 className="font-semibold">Recharge wallet</h3>
      <div className="flex flex-wrap gap-2">{SUGGESTED.map((a) => <Button key={a} type="button" variant={!custom && amount === a ? "default" : "outline"} onClick={() => { setAmount(a); setCustom(""); }}>{inr(a * 100)}</Button>)}</div>
      <div className="space-y-1"><Label htmlFor="recharge-custom">Custom amount (₹)</Label><Input id="recharge-custom" inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value.replace(/[^\d]/g, ""))} placeholder="e.g. 3000" /></div>
      <p className="text-xs text-muted-foreground">Any credit you've used is repaid first.</p>
      <Button disabled={disabled || !(value >= 100)} onClick={() => setConfirm(true)}>Recharge {value >= 100 ? inr(value * 100) : ""}</Button>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader><DialogTitle>Confirm recharge</DialogTitle><DialogDescription>Simulated payment — no real money moves in this demo.</DialogDescription></DialogHeader>
          <p className="text-3xl font-bold">{inr(value * 100)}</p>
          <DialogFooter><Button variant="outline" onClick={() => setConfirm(false)}>Cancel</Button><Button disabled={busy} onClick={pay}>{busy && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}Pay (demo)</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function CreditCard({ limit, status, pending, apps, onDone }: { limit: number; status: string; pending: boolean; apps: { id: number; amount: number; status: string; at: string; approved_limit?: number; reason: string }[]; onDone: () => void }) {
  const [amount, setAmount] = useState(""); const [reason, setReason] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try { await logisticsApi.applyCredit(Number(amount), reason); notify.success("Credit application sent to OrbitDine"); setAmount(""); setReason(""); onDone(); }
    catch (e) { notify.error(logisticsError(e)); } finally { setBusy(false); }
  };
  const latest = useMemo(() => apps.slice(0, 3), [apps]);
  return (
    <Card className="space-y-3 p-4">
      <h3 className="font-semibold">Credit facility</h3>
      <p className="text-sm text-muted-foreground">{status === "active" ? `Approved limit ${inr(limit)}. Credit covers bookings when your wallet runs short.` : "Wallets are prepaid. Apply for credit so bookings continue when your balance runs short."}</p>
      {pending ? <Badge variant="outline">Application under review</Badge> : (
        <div className="grid gap-2">
          <div className="space-y-1"><Label htmlFor="credit-amount">Credit amount (₹)</Label><Input id="credit-amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))} /></div>
          <div className="space-y-1"><Label htmlFor="credit-reason">Why do you need it?</Label><Textarea id="credit-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={2} /></div>
          <Button variant="outline" disabled={busy || Number(amount) < 500 || !reason.trim()} onClick={submit}>Apply for credit</Button>
        </div>
      )}
      {latest.length > 0 && <ul className="space-y-1 text-xs">{latest.map((a) => <li key={a.id} className="flex justify-between gap-2"><span>{dt(a.at)} · {inr(a.amount)}</span><Badge variant={a.status === "rejected" ? "destructive" : a.status === "approved" ? "default" : "outline"}>{a.status}{a.approved_limit ? ` · ${inr(a.approved_limit)}` : ""}</Badge></li>)}</ul>}
    </Card>
  );
}
