import { useState } from "react";
import { Crown, CalendarDays, Receipt, RefreshCw, AlertTriangle } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { Progress } from "@live/components/ui/progress";
import { Switch } from "@live/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@live/components/ui/dialog";
import { useSubscriptionCenter } from "@live/hooks/useSubscriptionCenter";
import { subscriptionCenterApi } from "@live/lib/api/subscriptionCenter";
import { DEMO_FORCED } from "@live/lib/runtimeConfig";
import {
  PLANS,
  TRIAL,
  DAY,
  USAGE_LABELS,
  capacity,
  money,
  price,
  type History,
  type Resource,
} from "@live/lib/subscriptions/model";
import PlanPicker from "./PlanPicker";
export default function SubscriptionCenter() {
  const { state: s, usage, loading, error, refresh } = useSubscriptionCenter();
  const [invoice, setInvoice] = useState<History | null>(null);
  const [action, setAction] = useState<"renew" | "authorize" | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (task: () => Promise<unknown>, text: string) => {
    setBusy(true);
    try {
      await task();
      await refresh();
      setMessage(text);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  };
  if (loading) return <p className="py-8 text-muted-foreground">Loading your subscription…</p>;
  if (!s || error)
    return (
      <div role="alert">
        <p>Subscription details are unavailable.</p>
        <Button onClick={refresh}>Try again</Button>
      </div>
    );
  const days = s.end <= 0 ? null : Math.max(0, Math.ceil((s.end - Date.now()) / DAY));
  const target = s.scheduled ?? { tier: s.tier, cycle: s.cycle };
  const manualTarget = s.status === "active" ? { tier: s.tier, cycle: s.cycle } : target;
  const expiry = s.end <= 0 ? "No scheduled expiry" : new Date(s.end).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const isFreePlan = (s.planLabel || "").toLowerCase() === "free";
  const complete = (success: boolean) =>
    run(
      () =>
        action === "renew"
          ? subscriptionCenterApi.renew(success ? "success" : "failure")
          : subscriptionCenterApi.renewal(true, success ? "success" : "failure"),
      success
        ? action === "renew"
          ? "Simulated renewal successful."
          : "Simulated auto-renewal authorization enabled. No real mandate was created."
        : action === "renew"
          ? "Simulated renewal failed. Access dates are unchanged."
          : "Simulated authorization failed. Auto-renewal remains off.",
    ).then(() => setAction(null));
  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs uppercase text-muted-foreground mb-2">Workspace / Subscription</p>
        <h1 className="font-heading text-3xl font-bold flex items-center gap-2">
          <Crown className="size-6 text-primary" />
          Subscription
        </h1>
      </header>
      <section className="border-y py-5 grid gap-5 sm:grid-cols-3">
        <div>
          <p className="text-sm text-muted-foreground">Current subscription</p>
          <p className="text-xl font-bold mt-1">
            {s.status === "trialing" ? `${PLANS[TRIAL.tier].name} trial` : (s.planLabel || PLANS[s.tier]?.name || "Subscription")}
          </p>
          <span
            className={`text-sm ${s.status === "expired" ? "text-destructive" : "text-primary"}`}
          >
            {s.status === "trialing"
              ? "Trial active · no payment required"
              : s.status === "expired"
                ? "Expired · data preserved"
                : "Active subscription"}
          </span>
        </div>
        <div>
          <p className="text-sm text-muted-foreground inline-flex gap-1">
            <CalendarDays className="size-4" />
            {s.status === "trialing" ? "Trial expires" : "Current period ends"}
          </p>
          <p className="text-xl font-bold mt-1">{expiry}</p>
          <p className="text-sm text-muted-foreground">{days === null ? "No expiry date set" : `${days} days remaining`}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Renewal</p>
          <p className="text-xl font-bold mt-1">{isFreePlan ? "No charge" : money(price(target.tier, target.cycle))}</p>
          <p className="text-sm text-muted-foreground">
            {target.cycle === "annual" ? "Yearly · 12 months access" : "Monthly"} ·{" "}
            {s.autoRenew ? "Automatic (simulated)" : "Manual"}
          </p>
        </div>
      </section>
      {(s.status === "expired" ||
        s.renewalFailed ||
        (s.status === "trialing" && days !== null && days <= TRIAL.remindDays)) && (
        <div role="alert" className="border-l-4 border-primary bg-accent/40 p-4 text-sm flex gap-3">
          <AlertTriangle className="size-5 shrink-0 text-primary" />
          <p>
            {s.status === "expired"
              ? "Your subscription has expired. Choose a paid plan or renew to restore access. All restaurant data is preserved."
              : s.renewalFailed
                ? "The simulated automatic renewal failed. Renew manually to restore access."
                : `Your trial ends in ${days ?? "—"} days. Choose a paid plan to keep your Pro features.`}
          </p>
        </div>
      )}
      {s.scheduled && (
        <p className="text-sm border-l-4 border-primary p-3 bg-accent/30">
          Scheduled change: {PLANS[s.scheduled.tier]?.name || s.scheduled.tier} ({s.scheduled.cycle}) on {expiry}.
          Current features remain available until then.
        </p>
      )}
      {message && (
        <p role="status" className="text-sm text-primary">
          {message}
        </p>
      )}
      <PlanPicker />
      <section className="space-y-4 border-t pt-6">
        <div>
          <h2 className="font-heading text-xl font-bold">Usage & capacity</h2>
          <p className="text-sm text-muted-foreground">
            Provisional limits · existing records are always retained
          </p>
        </div>
        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {usage &&
            Object.entries(USAGE_LABELS).map(([key, label]) => {
              const r = key as Resource;
              const metric = usage[r];
              const c = metric
                ? {
                    used: metric.used,
                    limit: metric.limit === undefined ? PLANS[s.tier].limits[r] : metric.limit,
                    remaining: (metric.limit === undefined ? PLANS[s.tier].limits[r] : metric.limit) === null ? null : Math.max(0, (metric.limit === undefined ? PLANS[s.tier].limits[r] : metric.limit)! - metric.used),
                    percent: (metric.limit === undefined ? PLANS[s.tier].limits[r] : metric.limit) === null ? 0 : (metric.limit === undefined ? PLANS[s.tier].limits[r] : metric.limit) === 0 ? (metric.used ? 100 : 0) : Math.min(100, (metric.used / (metric.limit === undefined ? PLANS[s.tier].limits[r] : metric.limit)!) * 100),
                  }
                : capacity(s, r, 0);
              return (
                <div key={key}>
                  <div className="flex justify-between gap-3 text-sm mb-2">
                    <span>{label}</span>
                    <span className="text-muted-foreground">
                      {c.used} / {c.limit === null ? "Unlimited" : c.limit}
                    </span>
                  </div>
                  <Progress value={c.percent} />
                  <p
                    className={`text-xs mt-1 ${c.limit !== null && c.used >= c.limit ? "text-destructive" : "text-muted-foreground"}`}
                  >
                    {c.remaining === null ? "Unlimited capacity" : `${c.remaining} remaining`}
                    {c.limit !== null && c.used > c.limit ? " · Above current capacity" : ""}
                  </p>
                </div>
              );
            })}
        </div>
      </section>
      <section className="border-t pt-6 space-y-4">
        <h2 className="font-heading text-xl font-bold">Renewal settings</h2>
        <div className="flex flex-wrap justify-between gap-4 items-center">
          <div className="space-y-1">
            <label htmlFor="auto-renew" className="flex gap-3 items-center font-medium">
              <Switch
                id="auto-renew"
                checked={s.autoRenew}
                disabled={busy || s.status === "trialing" || isFreePlan}
                onCheckedChange={(enabled) =>
                  enabled
                    ? setAction("authorize")
                    : run(
                        () => subscriptionCenterApi.renewal(false, "success"),
                        "Auto-renewal disabled. Access continues to the end of the current period.",
                      )
                }
              />
              Automatic renewal (simulated)
            </label>
            <p className="text-sm text-muted-foreground">
              {s.status === "trialing"
                ? "Choose a paid plan before setting up renewal."
                : isFreePlan
                  ? "Your current Free plan has no scheduled charge."
                  : `${money(price(target.tier, target.cycle))} on ${expiry}. No real payment authorization.`}
            </p>
          </div>
          <Button
            variant="outline"
            disabled={busy || s.status === "trialing" || isFreePlan}
            onClick={() => setAction("renew")}
          >
            <RefreshCw className="size-4 mr-2" />
            Renew manually
          </Button>
        </div>
      </section>
      <section className="border-t pt-6 space-y-4">
        <h2 className="font-heading text-xl font-bold">Subscription history</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-3">Date</th>
                <th>Plan / cycle</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Reference</th>
                <th>Invoice</th>
              </tr>
            </thead>
            <tbody>
              {s.history.map((h) => (
                <tr key={h.id} className="border-b">
                  <td className="py-3">{new Date(h.at).toLocaleDateString()}</td>
                  <td>
                    {PLANS[h.tier].name} · {h.cycle}
                    <p className="text-xs text-muted-foreground">{h.kind}</p>
                  </td>
                  <td>{money(h.amount)}</td>
                  <td className={h.status === "failed" ? "text-destructive" : "text-primary"}>
                    {h.status}
                  </td>
                  <td className="text-xs">{h.reference}</td>
                  <td>
                    {(h.status === "paid" || h.status === "failed") && (
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Preview simulated invoice"
                        aria-label={`Preview invoice ${h.reference}`}
                        onClick={() => setInvoice(h)}
                      >
                        <Receipt className="size-4" />
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {DEMO_FORCED && (
        <details className="border-t pt-4 text-sm">
          <summary className="cursor-pointer text-muted-foreground">Demo testing controls</summary>
          <div className="flex flex-wrap gap-2 pt-4">
            {s.status === "trialing" && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() =>
                  run(
                    () => subscriptionCenterApi.scenario("reminder"),
                    "Trial reminder preview enabled.",
                  )
                }
              >
                Trial ending soon
              </Button>
            )}
            <Button
              variant="outline"
              disabled={busy}
              onClick={() =>
                run(
                  () => subscriptionCenterApi.scenario("expire"),
                  "Subscription expired for testing. Restaurant data is untouched.",
                )
              }
            >
              Simulate expiry
            </Button>
            <Button
              variant="outline"
              disabled={busy || s.status !== "active"}
              onClick={() =>
                run(() => subscriptionCenterApi.scenario("renewal-due"), "Renewal date reached.")
              }
            >
              Reach renewal date
            </Button>
            <Button
              variant="outline"
              disabled={busy || s.status !== "active"}
              onClick={() =>
                run(
                  () => subscriptionCenterApi.scenario("renewal-due", "failure"),
                  "Automatic renewal failure simulated.",
                )
              }
            >
              Fail automatic renewal
            </Button>
            {!s.trialUsed && (
              <Button
                disabled={busy}
                onClick={() =>
                  run(subscriptionCenterApi.startTrial, "Trial started without payment.")
                }
              >
                Start {TRIAL.days}-day trial
              </Button>
            )}
          </div>
        </details>
      )}
      <Dialog open={action !== null} onOpenChange={(o) => !o && !busy && setAction(null)}>
        <DialogContent className="max-w-lg w-[calc(100%-2rem)]">
          <DialogHeader>
            <DialogTitle>
              {action === "authorize"
                ? "Simulated renewal authorization"
                : "Confirm manual renewal"}
            </DialogTitle>
            <DialogDescription>
              {PLANS[(action === "renew" ? manualTarget : target).tier]?.name || (action === "renew" ? manualTarget : target).tier} ·{" "}
              {(action === "renew" ? manualTarget : target).cycle} ·{" "}
              {money(
                price(
                  (action === "renew" ? manualTarget : target).tier,
                  (action === "renew" ? manualTarget : target).cycle,
                ),
              )}
              . No money is charged and no actual Razorpay mandate is created.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button disabled={busy} variant="outline" onClick={() => complete(false)}>
              Simulate failure
            </Button>
            <Button disabled={busy} onClick={() => complete(true)}>
              {busy ? "Processing…" : "Simulate success"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={invoice !== null} onOpenChange={(o) => !o && setInvoice(null)}>
        <DialogContent className="max-w-lg w-[calc(100%-2rem)]">
          <DialogHeader>
            <DialogTitle>OrbitDine · Simulated invoice</DialogTitle>
            <DialogDescription>
              Demo preview only — not a tax invoice or proof of a real payment.
            </DialogDescription>
          </DialogHeader>
          {invoice && (
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <dt>Reference</dt>
              <dd className="break-all">{invoice.reference}</dd>
              <dt>Issued</dt>
              <dd>{new Date(invoice.at).toLocaleDateString()}</dd>
              <dt>Plan</dt>
              <dd>{PLANS[invoice.tier]?.name || invoice.tier}</dd>
              <dt>Billing cycle</dt>
              <dd>{invoice.cycle}</dd>
              <dt>Status</dt>
              <dd>{invoice.status}</dd>
              <dt>Total</dt>
              <dd className="text-xl font-bold">{money(invoice.amount)}</dd>
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
