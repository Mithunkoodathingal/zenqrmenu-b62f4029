import { useState } from "react";
import { Check, Minus, ArrowUpRight, Crown } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { Card } from "@live/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@live/components/ui/dialog";
import { useNavigate } from "@live/router-compat";
import { getToken } from "@live/lib/auth";
import { subscriptionCenterApi } from "@live/lib/api/subscriptionCenter";
import { useSubscriptionCenter } from "@live/hooks/useSubscriptionCenter";
import {
  TIERS,
  PLANS,
  FEATURES,
  REQUIRED,
  USAGE_LABELS,
  rank,
  price,
  savings,
  money,
  active,
  type Tier,
  type Cycle,
} from "@live/lib/subscriptions/model";
export default function PlanPicker() {
  const { state: s, usage, refresh } = useSubscriptionCenter();
  const navigate = useNavigate();
  const [cycle, setCycle] = useState<Cycle>("monthly");
  const [selected, setSelected] = useState<Tier | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const isFreePlan = (s?.planLabel || "").toLowerCase().includes("free");
  const hasPaidPlan = !!s && !isFreePlan && s.status === "active" && active(s);
  const lower =
    hasPaidPlan && selected !== null && rank(selected) < rank(s!.tier);
  const choose = (tier: Tier) => {
    if (!getToken()) {
      navigate("/login");
      return;
    }
    setMessage("");
    setSelected(tier);
  };
  const submit = async (success: boolean) => {
    if (!selected) return;
    setBusy(true);
    try {
      if (lower) await subscriptionCenterApi.downgrade(selected, cycle);
      else await subscriptionCenterApi.purchase(selected, cycle, success ? "success" : "failure");
      await refresh();
      setMessage(
        lower
          ? "Downgrade scheduled. Your current access remains until the period ends."
          : success
            ? "Simulated payment successful. Your plan is now active."
            : "Simulated payment failed. Your existing plan and data are unchanged.",
      );
      if (lower || success) setSelected(null);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  };
  const lost =
    lower && s && selected
      ? Object.keys(FEATURES).filter(
          (f) =>
            rank(REQUIRED[f as keyof typeof FEATURES]) <= rank(s.tier) &&
            rank(REQUIRED[f as keyof typeof FEATURES]) > rank(selected),
        )
      : [];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-2xl font-bold">Choose your plan</h2>
        <div
          className="inline-flex gap-1 border rounded-lg p-1 bg-card"
          role="group"
          aria-label="Billing cycle"
        >
          <Button
            size="sm"
            variant={cycle === "monthly" ? "default" : "ghost"}
            onClick={() => setCycle("monthly")}
          >
            Monthly
          </Button>
          <Button
            size="sm"
            variant={cycle === "annual" ? "default" : "ghost"}
            onClick={() => setCycle("annual")}
          >
            Yearly · 2 months free
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {TIERS.map((tier) => {
          const p = PLANS[tier];
          const current =
            hasPaidPlan && s?.tier === tier && s.cycle === cycle;
          return (
            <Card
              key={tier}
              className={`p-5 rounded-lg flex flex-col relative ${tier === "growth" ? "border-primary bg-accent/30" : ""}`}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="font-bold text-xl">{p.name}</h3>
                {tier === "growth" && (
                  <span className="text-xs text-primary font-semibold inline-flex items-center gap-1">
                    <Crown className="size-3" /> Recommended
                  </span>
                )}
              </div>
              <div>
                <strong className="text-3xl font-bold">{money(price(tier, cycle))}</strong>
                <span className="text-sm text-muted-foreground">
                  /{cycle === "annual" ? "year" : "month"}
                </span>
              </div>
              <div className="min-h-16 py-2 text-sm text-muted-foreground">
                {cycle === "annual" ? (
                  <>
                    <p>{money(price(tier, cycle) / 12)}/month equivalent</p>
                    <p className="text-primary">Save {money(savings(tier))} · 12 months access</p>
                  </>
                ) : (
                  <p>Billed monthly</p>
                )}
              </div>
              <ul className="space-y-2 text-sm flex-1 mb-5">
                {Object.entries(FEATURES)
                  .filter(([f]) => rank(REQUIRED[f as keyof typeof FEATURES]) <= rank(tier))
                  .map(([f, label]) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="size-4 text-primary shrink-0 mt-0.5" />
                      {label}
                    </li>
                  ))}
              </ul>
              <Button
                className="w-full"
                variant={tier === "growth" ? "default" : "outline"}
                disabled={current}
                onClick={() => choose(tier)}
              >
                {current
                  ? "Current Plan"
                  : hasPaidPlan && s
                    ? rank(tier) < rank(s.tier)
                      ? "Downgrade"
                      : tier === s.tier
                        ? "Change billing cycle"
                        : "Upgrade"
                    : `Choose ${p.name}`}
                {!current && <ArrowUpRight className="size-4 ml-1" />}
              </Button>
            </Card>
          );
        })}
      </div>
      <div className="overflow-x-auto border-y">
        <table className="w-full text-sm min-w-[480px]">
          <caption className="text-left font-semibold py-4 text-lg">Compare features</caption>
          <thead>
            <tr className="border-b">
              <th className="text-left p-3">Feature</th>
              {TIERS.map((t) => (
                <th key={t} className="p-3">
                  {PLANS[t].name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(FEATURES).map(([f, label]) => (
              <tr key={f} className="border-b last:border-0">
                <td className="p-3">{label}</td>
                {TIERS.map((t) => (
                  <td key={t} className="p-3 text-center">
                    {rank(t) >= rank(REQUIRED[f as keyof typeof FEATURES]) ? (
                      <Check aria-label="Included" className="size-4 mx-auto text-primary" />
                    ) : (
                      <Minus
                        aria-label="Not included"
                        className="size-4 mx-auto text-muted-foreground"
                      />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {message && (
        <p role="status" className="text-sm text-primary">
          {message}
        </p>
      )}
      <Dialog
        open={selected !== null}
        onOpenChange={(o) => {
          if (!o && !busy) setSelected(null);
        }}
      >
        <DialogContent className="max-w-lg w-[calc(100%-2rem)] max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{lower ? "Schedule downgrade" : "Confirm simulated checkout"}</DialogTitle>
            <DialogDescription>
              {selected &&
                `${PLANS[selected].name} · ${cycle === "annual" ? "Yearly" : "Monthly"} · ${money(price(selected, cycle))}`}
            </DialogDescription>
          </DialogHeader>
          {lower ? (
            <div className="text-sm space-y-3">
              <p>
                Takes effect {s && s.end > 0 ? new Date(s.end).toLocaleDateString() : "at the end of the current period"}. No payment is taken today.
              </p>
              <p>
                Features no longer available:{" "}
                {lost.map((f) => FEATURES[f as keyof typeof FEATURES]).join(", ") || "None"}.
              </p>
              {usage &&
                selected &&
                Object.entries(usage)
                  .filter(([r, metric]) => {
                    const max = PLANS[selected].limits[r as keyof typeof usage];
                    return !!metric && max !== null && max !== undefined && metric.used > max;
                  })
                  .map(([r, metric]) => (
                    <p key={r} className="text-destructive">
                      {USAGE_LABELS[r as keyof typeof usage]}: {metric?.used ?? 0} used, new limit{" "}
                      {PLANS[selected].limits[r as keyof typeof usage]}.
                    </p>
                  ))}
              <p>All data is retained. Excess usage blocks new additions, not existing records.</p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              This is a simulated payment. No money is charged and no real recurring mandate is
              created.{" "}
              {cycle === "annual" &&
                "Annual billing charges ten months and provides twelve months of access."}
            </p>
          )}
          {message && (
            <p role="alert" className="text-sm">
              {message}
            </p>
          )}
          <DialogFooter>
            {!lower && (
              <Button disabled={busy} variant="outline" onClick={() => submit(false)}>
                Simulate failure
              </Button>
            )}
            <Button disabled={busy} onClick={() => submit(true)}>
              {busy ? "Processing…" : lower ? "Schedule change" : "Simulate successful payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
