import { useState } from "react";
import { Button } from "@live/components/ui/button";
import { RefreshCw, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { useReconcile } from "@live/hooks/usePayments";
import { notify } from "@live/lib/notify";
import { StatusBadge } from "@live/components/common/StatusBadge";
import { JsonViewer } from "./JsonViewer";

interface Props {
  paymentId: string | number;
}

export function ReconcilePanel({ paymentId }: Props) {
  const reconcile = useReconcile();
  const [result, setResult] = useState<any>(null);

  const run = () => {
    reconcile.mutate(paymentId, {
      onSuccess: (r) => {
        setResult(r);
        notify.success("Reconciliation complete");
      },
      onError: (e: Error) => notify.error("Reconciliation failed", e),
    });
  };

  return (
    <div className="rounded-lg border p-4 space-y-4 bg-card">
      <div className="flex items-center justify-between">
        <div className="font-medium">Reconciliation</div>
        <Button onClick={run} disabled={reconcile.isPending} size="sm">
          {reconcile.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          Reconcile Payment
        </Button>
      </div>
      {result && (
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-muted-foreground text-xs">Gateway Status</div>
              <StatusBadge kind="payment" value={result.gateway_status} />
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Local Status</div>
              <StatusBadge kind="payment" value={result.local_status} />
            </div>
          </div>
          {result.gateway_status === result.local_status ? (
            <div className="flex items-center gap-2 text-green-600 text-sm">
              <CheckCircle2 className="h-4 w-4" /> Payment is in sync
            </div>
          ) : (
            <div className="flex items-center gap-2 text-yellow-600 text-sm">
              <AlertTriangle className="h-4 w-4" /> Mismatch detected
            </div>
          )}
          {result.payment_fixes?.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">Payment Fixes</div>
              <ul className="list-disc list-inside text-sm">{result.payment_fixes.map((f: string, i: number) => <li key={i}>{f}</li>)}</ul>
            </div>
          )}
          {result.order_fixes?.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">Order Fixes</div>
              <ul className="list-disc list-inside text-sm">{result.order_fixes.map((f: string, i: number) => <li key={i}>{f}</li>)}</ul>
            </div>
          )}
          <JsonViewer data={result.differences} title="Differences" />
        </div>
      )}
    </div>
  );
}
