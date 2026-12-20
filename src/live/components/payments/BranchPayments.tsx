import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, ShieldCheck, ShieldAlert, ArrowRight, RefreshCw, CheckCircle2 } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Badge } from "@live/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { ServerPending } from "@live/components/common/ServerPending";
import { isNotAvailable, plannedApi, type BranchPaymentAccount } from "@live/lib/api/planned";
import { normalizeError } from "@live/api/client";
import { notify } from "@live/lib/notify";

const onErr = (e: unknown) => notify.error(isNotAvailable(e) ? e.message : normalizeError(e).message);
const mask = (k: string) => (k.length > 10 ? `${k.slice(0, 9)}…${k.slice(-4)}` : k || "—");

/** Per-branch Razorpay accounts: inherit the parent account or connect the branch's own. */
export function BranchPayments() {
  const q = useQuery({ queryKey: ["branch-payment-accounts"], queryFn: plannedApi.branchPaymentAccounts, retry: false });
  if (isNotAvailable(q.error)) return <ServerPending feature="Branch payment accounts" endpoint={q.error.endpoint} />;
  return (
    <div className="space-y-4">
      <Card className="p-5 space-y-4">
        <div>
          <h3 className="font-semibold">Branch payment accounts</h3>
          <p className="text-sm text-muted-foreground">Each branch either uses the main Razorpay account above or its own. Online payments for a branch's orders go to the account shown under "Money goes to". A branch with an unverified own account falls back to the main account.</p>
        </div>
        {q.isLoading && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
        {q.error && !isNotAvailable(q.error) && <p className="text-sm text-destructive">{normalizeError(q.error).message}</p>}
        {q.data?.map((a) => <AccountRow key={a.branch_id} a={a} />)}
      </Card>
      <Reconciliation />
    </div>
  );
}

function AccountRow({ a }: { a: BranchPaymentAccount }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ key: a.razorpay_key_id, secret: "", env: a.environment });
  const done = () => { qc.invalidateQueries({ queryKey: ["branch-payment-accounts"] }); qc.invalidateQueries({ queryKey: ["branches"] }); };
  const save = useMutation({
    mutationFn: (mode: "inherit" | "own") => plannedApi.saveBranchPaymentAccount(a.branch_id, mode === "inherit" ? { mode } : { mode, razorpay_key_id: f.key.trim(), razorpay_key_secret: f.secret || undefined, environment: f.env }),
    onSuccess: (_r, mode) => { done(); setOpen(false); setF((x) => ({ ...x, secret: "" })); notify.success(mode === "inherit" ? "Branch now uses the main account" : "Branch account saved", mode === "own" ? "Verify it so payments start going there." : undefined); },
    onError: onErr,
  });
  const verify = useMutation({
    mutationFn: () => plannedApi.verifyBranchPaymentAccount(a.branch_id),
    onSuccess: (r) => { done(); notify.success("Account verified", r.message); }, onError: (e) => { done(); onErr(e); },
  });
  return (
    <div className="rounded-lg border p-3 space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <p className="font-medium">{a.branch_name}</p>
          <p className="text-xs text-muted-foreground">{a.mode === "inherit" ? "Uses the main account" : <>Own account {mask(a.razorpay_key_id)} · {a.environment}</>}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {a.mode === "own" && (a.verified
            ? <Badge variant="secondary" className="gap-1"><ShieldCheck className="h-3 w-3" />Verified{a.merchant_name ? ` · ${a.merchant_name}` : ""}</Badge>
            : <Badge variant="outline" className="gap-1 border-destructive/40 text-destructive"><ShieldAlert className="h-3 w-3" />Not verified</Badge>)}
          {a.mode === "own" && !a.verified && <Button size="sm" variant="hero" disabled={verify.isPending} onClick={() => verify.mutate()}>{verify.isPending && <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />}Verify</Button>}
          <Button size="sm" variant="outline" onClick={() => setOpen(!open)}>{a.mode === "own" ? "Change" : "Use own account"}</Button>
          {a.mode === "own" && <Button size="sm" variant="ghost" onClick={() => save.mutate("inherit")}>Use main account</Button>}
        </div>
      </div>
      <p className="text-xs flex items-center gap-1.5 text-muted-foreground">Money goes to <ArrowRight className="h-3 w-3" />
        <span className="font-medium text-foreground">{a.routes_to.merchant}</span> ({mask(a.routes_to.key_id)})
        {a.routes_to.source === "parent_fallback" && <span className="text-destructive">— main account until this branch's account is verified</span>}
      </p>
      {open && (
        <div className="grid sm:grid-cols-[1fr_1fr_120px_auto] gap-2 items-end border-t pt-3">
          <div><Label htmlFor={`k-${a.branch_id}`}>Key ID</Label><Input id={`k-${a.branch_id}`} value={f.key} onChange={(e) => setF({ ...f, key: e.target.value })} placeholder="rzp_test_…" className="mt-1" /></div>
          <div><Label htmlFor={`s-${a.branch_id}`}>Key secret</Label><Input id={`s-${a.branch_id}`} type="password" value={f.secret} onChange={(e) => setF({ ...f, secret: e.target.value })} placeholder={a.has_key_secret ? "Saved — leave blank to keep" : "Required"} className="mt-1" /></div>
          <div><Label>Mode</Label>
            <Select value={f.env} onValueChange={(v) => setF({ ...f, env: v as "test" | "live" })}>
              <SelectTrigger className="mt-1" aria-label="Mode"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="test">Test</SelectItem><SelectItem value="live">Live</SelectItem></SelectContent>
            </Select></div>
          <Button disabled={!f.key.trim() || (!a.has_key_secret && !f.secret) || save.isPending} onClick={() => save.mutate("own")}>Save</Button>
        </div>
      )}
    </div>
  );
}

function Reconciliation() {
  const qc = useQueryClient();
  const [branch, setBranch] = useState<string>("all");
  const accounts = useQuery({ queryKey: ["branch-payment-accounts"], queryFn: plannedApi.branchPaymentAccounts, retry: false });
  const q = useQuery({ queryKey: ["reconciliation", branch], queryFn: () => plannedApi.reconciliation(branch === "all" ? undefined : Number(branch)), retry: false });
  const run = useMutation({ mutationFn: plannedApi.runReconciliation, onSuccess: (r) => { qc.invalidateQueries({ queryKey: ["reconciliation"] }); notify.success("Reconciliation finished", `${r.updated} payment${r.updated === 1 ? "" : "s"} checked.`); }, onError: onErr });
  const resolve = useMutation({ mutationFn: (id: number) => plannedApi.resolveReconciliation(id), onSuccess: () => qc.invalidateQueries({ queryKey: ["reconciliation"] }), onError: onErr });
  if (isNotAvailable(q.error)) return <ServerPending feature="Transaction reconciliation" endpoint={q.error.endpoint} />;
  const s = q.data?.summary;
  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div><h3 className="font-semibold">Transaction reconciliation</h3>
          <p className="text-sm text-muted-foreground">Checks every online payment landed in the account its branch should be paid into.</p></div>
        <div className="flex gap-2">
          <Select value={branch} onValueChange={setBranch}>
            <SelectTrigger className="w-44" aria-label="Branch"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All branches</SelectItem>{accounts.data?.map((a) => <SelectItem key={a.branch_id} value={String(a.branch_id)}>{a.branch_name}</SelectItem>)}</SelectContent>
          </Select>
          <Button variant="outline" disabled={run.isPending} onClick={() => run.mutate()}>{run.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-1" />}Run check</Button>
        </div>
      </div>
      {s && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="rounded-md bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Online total</p><p className="font-bold">₹{s.total.toFixed(0)}</p></div>
          <div className="rounded-md bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Settled</p><p className="font-bold">{s.settled}</p></div>
          <div className="rounded-md bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Pending</p><p className="font-bold">{s.pending}</p></div>
          <div className="rounded-md bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Mismatched</p><p className={`font-bold ${s.mismatch ? "text-destructive" : ""}`}>{s.mismatch}</p></div>
        </div>
      )}
      {s?.by_account.length ? <p className="text-xs text-muted-foreground">By account: {s.by_account.map((x) => `${mask(x.account)} ₹${x.amount.toFixed(0)} (${x.count})`).join(" · ")}</p> : null}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground [&_th]:px-3 [&_th]:py-2"><tr><th>Order</th><th>Branch</th><th className="text-right">Amount</th><th>Paid into</th><th>Status</th><th /></tr></thead>
          <tbody>
            {q.data?.rows.map((r) => (
              <tr key={r.order_id} className="border-t [&_td]:px-3 [&_td]:py-2">
                <td className="font-medium">{r.order_number}</td>
                <td>{r.branch_name}</td>
                <td className="text-right tabular-nums">₹{r.amount.toFixed(0)}</td>
                <td className="font-mono text-xs">{mask(r.account)}{r.account !== r.expected_account && <span className="block text-destructive font-sans">expected {mask(r.expected_account)}</span>}</td>
                <td>{r.settlement_status === "settled" ? <span className="inline-flex items-center gap-1 text-primary"><CheckCircle2 className="h-3.5 w-3.5" />Settled</span>
                  : r.settlement_status === "mismatch" ? <span className="text-destructive">Mismatch</span> : <span className="text-muted-foreground">Pending</span>}</td>
                <td className="text-right">{r.settlement_status === "mismatch" && <Button size="sm" variant="ghost" onClick={() => resolve.mutate(r.order_id)}>Mark resolved</Button>}</td>
              </tr>
            ))}
            {q.data && !q.data.rows.length && <tr><td colSpan={6} className="py-6 text-center text-muted-foreground">No online payments yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
