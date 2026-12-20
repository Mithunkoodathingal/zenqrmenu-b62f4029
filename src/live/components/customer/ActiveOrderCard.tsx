import { useState } from "react";
import { Link } from "@live/router-compat";
import { useQueryClient } from "@tanstack/react-query";
import { KeyRound, MapPin } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Badge } from "@live/components/ui/badge";
import { LiveTrackingMap } from "@live/components/delivery/LiveTrackingMap";
import { useOrderTracking } from "@live/hooks/useOrderTracking";
import type { CustomerOrderSummary } from "@live/lib/api/planned";
import { kindOf, stageIndex, stagesFor, toStage } from "@live/lib/orderStatus";
import { demoConfirmHandover, isDemoOrder } from "@live/lib/demo/demoData";
import { notify } from "@live/lib/notify";

/** Live status + map for one pickup/delivery order, shown until its handover code is confirmed. */
export function ActiveOrderCard({ order }: { order: CustomerOrderSummary }) {
  const qc = useQueryClient();
  const { data } = useOrderTracking(order.id, 8_000);
  const kind = kindOf(order.order_type);
  const stage = toStage(data?.status ?? order.status);
  const idx = stageIndex(stage, kind);
  const steps = stagesFor(kind);
  const [code, setCode] = useState("");

  const confirmDemo = () => {
    const r = demoConfirmHandover(order.id, code);
    if (!r.ok) { notify.error(r.message); return; }
    notify.success(r.message);
    qc.invalidateQueries({ queryKey: ["my-orders"] });
  };

  return (
    <Card className="p-4 space-y-4 border-primary/40">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs text-muted-foreground capitalize">{kind} order {order.is_test_order && <Badge variant="secondary" className="ml-1">Test order</Badge>}</p>
          <p className="font-semibold">{order.restaurant_name} <span className="font-normal text-muted-foreground">#{order.order_number ?? order.id}</span></p>
        </div>
        <Button asChild size="sm" variant="outline"><Link to={`/track/${order.id}`}><MapPin className="h-4 w-4 mr-1" />Full tracking</Link></Button>
      </div>

      <ol className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Order progress">
        {steps.map((s, i) => (
          <li key={s.key} className="flex items-center gap-2 text-sm">
            <span className={`h-2.5 w-2.5 rounded-full ${i <= idx ? "bg-primary" : "bg-muted"}`} />
            <span className={i === idx ? "font-semibold" : i < idx ? "" : "text-muted-foreground"}>{s.label}</span>
          </li>
        ))}
      </ol>

      {data && (data.restaurant || data.partner || data.customer) && <LiveTrackingMap tracking={data} height={260} />}

      {order.handover_code && (
        <div className="rounded-lg bg-primary/10 p-3 text-sm flex flex-wrap items-center gap-3">
          <KeyRound className="h-4 w-4 text-primary" />
          <span>Handover code: <b className="tracking-widest text-base">{order.handover_code}</b></span>
          <span className="text-muted-foreground">Show it to the {kind === "delivery" ? "rider" : "counter"} — the order closes once they confirm it.</span>
        </div>
      )}

      {isDemoOrder(order.id) && order.handover_code && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Demo: act as the {kind === "delivery" ? "rider" : "counter"}</span>
          <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" maxLength={4} aria-label="Handover code"
            className="h-9 w-24 rounded-md border bg-background px-2 tracking-widest" placeholder="Code" />
          <Button size="sm" onClick={confirmDemo} disabled={code.length !== 4}>Confirm handover</Button>
        </div>
      )}
    </Card>
  );
}
