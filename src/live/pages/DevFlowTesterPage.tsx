// ============================================================================
// /dev/flow-tester — DEV-ONLY end-to-end flow simulator
// ----------------------------------------------------------------------------
// Not routed in production builds. Simulates order → payment → OTP → refund
// paths using the same contracts + shared utilities the app uses.
// ============================================================================
import { useMemo, useState } from "react";
import { Navigate } from "@live/router-compat";
import { Button } from "@live/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@live/components/ui/card";
import { Badge } from "@live/components/ui/badge";
import { Separator } from "@live/components/ui/separator";
import { StatusBadge } from "@live/components/common/StatusBadge";
import { EmptyState } from "@live/components/common/EmptyState";
import { notify } from "@live/lib/notify";
import { computeTotals, formatMoney } from "@live/lib/totals";
import { getAllFeatureFlags, isFeatureEnabled, setFeatureOverride, type FeatureFlagKey } from "@live/lib/featureFlags";
import { estimateDeliveryQuote } from "@live/lib/deliveryEngine";
import { normalizeApiError } from "@live/lib/apiError";
import type { OrderType, PaymentStatus, RefundStatus } from "@live/lib/contracts/apiContracts";

type StepStatus = "idle" | "running" | "ok" | "fail";
interface Step { key: string; label: string; status: StepStatus; note?: string; }

const SAMPLE_ITEMS = [
  { name: "Margherita Pizza", price: 249, quantity: 1 },
  { name: "Garlic Bread",     price: 129, quantity: 2 },
  { name: "Coke 500ml",       price: 60,  quantity: 2, addons: [{ price: 10 }] },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function DevFlowTesterPage() {
  if (!isFeatureEnabled("DEV_TOOLS")) return <Navigate to="/" replace />;

  const [orderType, setOrderType] = useState<OrderType>("delivery");
  const [paymentOutcome, setPaymentOutcome] = useState<"success" | "failure">("success");
  const [steps, setSteps] = useState<Step[]>([]);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("created");
  const [refundStatus, setRefundStatus] = useState<RefundStatus | null>(null);
  const [running, setRunning] = useState(false);
  const [flags, setFlags] = useState(getAllFeatureFlags());

  const totals = useMemo(() => computeTotals({
    items: SAMPLE_ITEMS, taxPercent: 5, packing: 20,
    delivery: orderType === "delivery" ? 40 : 0,
  }), [orderType]);

  const quote = useMemo(() => estimateDeliveryQuote({
    restaurant: { latitude: 12.9716, longitude: 77.5946 },
    customer:   { latitude: 12.9800, longitude: 77.6100 },
    maxKm: 10, freeKm: 2, chargePerExtraKm: 15,
    subtotal: totals.subtotal, minimumOrder: 100,
  }), [totals.subtotal]);

  function reset() {
    setSteps([]);
    setPaymentStatus("created");
    setRefundStatus(null);
  }

  function push(step: Step) { setSteps((s) => [...s, step]); }
  function patchLast(patch: Partial<Step>) {
    setSteps((s) => s.map((x, i) => (i === s.length - 1 ? { ...x, ...patch } : x)));
  }

  async function runStep(label: string, fn: () => Promise<void>) {
    push({ key: label, label, status: "running" });
    try { await fn(); patchLast({ status: "ok" }); }
    catch (e) {
      const n = normalizeApiError(e);
      patchLast({ status: "fail", note: n.message });
      throw e;
    }
  }

  async function runFlow() {
    reset();
    setRunning(true);
    try {
      await runStep("Create order", async () => { await wait(300); });
      await runStep("Compute totals", async () => {
        if (totals.grand_total <= 0) throw new Error("Totals came out zero");
      });
      if (orderType === "delivery") {
        await runStep("Delivery validation", async () => {
          await wait(200);
          if (!quote.insideArea) throw new Error("Address is outside delivery area");
          if (!quote.minimumMet) throw new Error("Below minimum order");
        });
      }
      if (isFeatureEnabled("PAYMENTS_ENABLED")) {
        await runStep("Create payment (Razorpay order)", async () => {
          await wait(400); setPaymentStatus("pending");
        });
        await runStep("Gateway checkout", async () => {
          await wait(600);
          if (paymentOutcome === "failure") { setPaymentStatus("failed"); throw new Error("Payment declined by gateway"); }
          setPaymentStatus("authorized");
        });
        await runStep("Verify payment signature", async () => {
          await wait(300); setPaymentStatus("paid");
        });
      }
      if (isFeatureEnabled("OTP_ENABLED") && orderType !== "dinein") {
        await runStep("Send OTP to customer", async () => { await wait(250); });
        await runStep("Verify OTP", async () => { await wait(250); });
      }
      await runStep("Order confirmed", async () => { await wait(150); });
      notify.success("Flow completed", `${orderType.toUpperCase()} order simulated end-to-end.`);
    } catch {
      notify.error("Flow halted", "See failed step below.");
    } finally { setRunning(false); }
  }

  async function runRefundFlow() {
    if (paymentStatus !== "paid") { notify.warning("Refund requires a paid order", "Run the flow with a successful payment first."); return; }
    setRunning(true);
    try {
      await runStep("Create refund", async () => { await wait(300); setRefundStatus("pending"); });
      await runStep("Gateway refund processing", async () => { await wait(500); setRefundStatus("processing"); });
      await runStep("Refund processed", async () => { await wait(300); setRefundStatus("processed"); setPaymentStatus("refunded"); });
      notify.success("Refund complete");
    } catch { notify.error("Refund halted"); }
    finally { setRunning(false); }
  }

  function toggleFlag(k: FeatureFlagKey) {
    const next = !flags[k];
    setFeatureOverride(k, next);
    setFlags(getAllFeatureFlags());
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Flow Tester</h1>
          <p className="text-sm text-muted-foreground">Dev-only end-to-end simulator using the shared contracts + utilities.</p>
        </div>
        <Badge variant="outline">DEV</Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Scenario</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-xs font-medium mb-2">Order Type</div>
              <div className="flex gap-2">
                {(["dinein", "pickup", "delivery"] as OrderType[]).map((t) => (
                  <Button key={t} size="sm" variant={orderType === t ? "default" : "outline"} onClick={() => setOrderType(t)}>{t}</Button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium mb-2">Payment Outcome</div>
              <div className="flex gap-2">
                <Button size="sm" variant={paymentOutcome === "success" ? "default" : "outline"} onClick={() => setPaymentOutcome("success")}>Success</Button>
                <Button size="sm" variant={paymentOutcome === "failure" ? "destructive" : "outline"} onClick={() => setPaymentOutcome("failure")}>Failure</Button>
              </div>
            </div>
            <Separator />
            <div className="text-sm space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatMoney(totals.subtotal)}</span></div>
              <div className="flex justify-between"><span>Tax (5%)</span><span>{formatMoney(totals.tax)}</span></div>
              <div className="flex justify-between"><span>Packing</span><span>{formatMoney(totals.packing)}</span></div>
              <div className="flex justify-between"><span>Delivery</span><span>{formatMoney(totals.delivery)}</span></div>
              <div className="flex justify-between font-semibold border-t pt-1 mt-1"><span>Grand total</span><span>{formatMoney(totals.grand_total)}</span></div>
              {orderType === "delivery" && (
                <div className="text-xs text-muted-foreground pt-2">
                  Distance: {quote.distanceKm.toFixed(2)} km · ETA: {quote.etaMinutes} min · Inside area: {String(quote.insideArea)}
                </div>
              )}
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={runFlow} disabled={running}>Run flow</Button>
              <Button variant="outline" onClick={runRefundFlow} disabled={running}>Run refund</Button>
              <Button variant="ghost" onClick={reset} disabled={running}>Reset</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Feature Flags</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 gap-1 text-sm">
            {(Object.keys(flags) as FeatureFlagKey[]).map((k) => (
              <button key={k} onClick={() => toggleFlag(k)} className="flex justify-between items-center py-1 px-2 rounded hover:bg-muted text-left">
                <span className="font-mono text-xs">{k}</span>
                <Badge variant={flags[k] ? "default" : "outline"}>{flags[k] ? "ON" : "OFF"}</Badge>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-3">
            Flow steps
            <StatusBadge kind="payment" value={paymentStatus} />
            {refundStatus && <StatusBadge kind="refund" value={refundStatus} />}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {steps.length === 0 ? (
            <EmptyState title="No run yet" description="Choose a scenario above and click Run flow." />
          ) : (
            <ol className="space-y-2">
              {steps.map((s, i) => (
                <li key={i} className="flex items-center gap-3 text-sm">
                  <span className="w-6 text-muted-foreground">{i + 1}.</span>
                  <span className="flex-1">{s.label}</span>
                  <Badge variant={s.status === "ok" ? "default" : s.status === "fail" ? "destructive" : "outline"}>
                    {s.status}
                  </Badge>
                  {s.note && <span className="text-xs text-muted-foreground max-w-[40%] truncate">{s.note}</span>}
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
