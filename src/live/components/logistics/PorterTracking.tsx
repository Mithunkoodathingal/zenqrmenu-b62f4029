import { useQuery } from "@tanstack/react-query";
import { Phone, Truck } from "lucide-react";
import { Progress } from "@live/components/ui/progress";
import { HAPPY_PATH, logisticsApi, STAGE_LABEL } from "@live/lib/api/logistics";
import { cn } from "@live/lib/utils";

/** Diner view of an OrbitDine/Porter delivery: progress and driver only. */
export function PorterTracking({ orderId }: { orderId: number }) {
  const q = useQuery({ queryKey: ["porter-tracking", orderId], queryFn: () => logisticsApi.publicTracking(orderId), refetchInterval: 8000, retry: false });
  const t = q.data;
  if (!t) return null;
  if (t.manual) return <p className="mb-3 rounded-md border p-3 text-sm">The restaurant's own rider is delivering this order.</p>;
  const reached = new Set(t.history.map((h) => h.stage));
  const off = !HAPPY_PATH.includes(t.stage);
  return (
    <section aria-label="Delivery partner tracking" className="mb-4 space-y-3 rounded-md border p-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold"><Truck className="h-4 w-4 text-primary" />Delivery by OrbitDine · Porter <span className="text-xs font-normal text-muted-foreground">(demo)</span></h2>
      {t.driver && <div className="space-y-1 text-sm"><p className="font-medium">{t.driver.name} · {t.driver.vehicle} · {t.driver.plate}</p><p className="flex items-center gap-1 text-xs text-muted-foreground"><Phone className="h-3 w-3" />{t.driver.phone}</p><Progress value={t.driver.progress} aria-label="Delivery progress" /></div>}
      <ol className="flex flex-wrap gap-1 text-xs">{HAPPY_PATH.slice(4).map((s) => <li key={s} className={cn("rounded-full border px-2 py-0.5", reached.has(s) ? "border-primary bg-primary/10 text-foreground" : "text-muted-foreground")}>{STAGE_LABEL[s]}</li>)}</ol>
      {off && <p className="text-sm text-destructive">{t.stage === "customer_cancelled" ? "This delivery was cancelled." : t.stage === "porter_cancelled" || t.stage === "booking_failed" || t.stage === "funding_failed" ? "We're arranging another rider for your order." : STAGE_LABEL[t.stage]}</p>}
    </section>
  );
}
