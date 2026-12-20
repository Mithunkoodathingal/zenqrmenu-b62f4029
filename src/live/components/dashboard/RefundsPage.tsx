import { useState } from "react";
import { useRefundList, useCancelRefund } from "@live/hooks/usePayments";
import { DataTable, type Column } from "@live/components/common/DataTable";
import { StatusBadge } from "@live/components/common/StatusBadge";
import { Button } from "@live/components/ui/button";
import { ConfirmDialog } from "@live/components/common/ConfirmDialog";
import { notify } from "@live/lib/notify";

interface RefundRow {
  id: string | number;
  payment_id: string | number;
  amount: number;
  currency?: string;
  reason?: string;
  status: string;
  created_at?: string;
}

export default function RefundsPage() {
  const { data, isLoading } = useRefundList();
  const cancel = useCancelRefund();
  const [confirmId, setConfirmId] = useState<string | number | null>(null);

  const rows = (Array.isArray(data) ? data : (data as any)?.results ?? []) as RefundRow[];

  const columns: Column<RefundRow>[] = [
    { key: "id", header: "Refund", cell: (r) => <span className="font-mono text-xs">#{r.id}</span> },
    { key: "pay", header: "Payment", cell: (r) => <span className="font-mono text-xs">#{r.payment_id}</span> },
    { key: "amt", header: "Amount", cell: (r) => `${r.currency ?? "INR"} ${r.amount}` },
    { key: "reason", header: "Reason", cell: (r) => <span className="text-sm">{r.reason ?? "—"}</span> },
    { key: "status", header: "Status", cell: (r) => <StatusBadge kind="refund" value={r.status} /> },
    { key: "created", header: "Created", cell: (r) => r.created_at ? new Date(r.created_at).toLocaleString() : "—" },
    { key: "actions", header: "", cell: (r) => (
      <Button size="sm" variant="outline" disabled={!["pending", "processing"].includes(r.status)} onClick={() => setConfirmId(r.id)}>
        Cancel
      </Button>
    ) },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-heading">Refund Center</h1>
        <p className="text-muted-foreground text-sm">Track and manage all refund requests.</p>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={isLoading}
        emptyTitle="No refunds yet"
        emptyDescription="Refunds you issue from Payment History will show here."
      />

      <ConfirmDialog
        open={confirmId != null}
        onOpenChange={(o) => !o && setConfirmId(null)}
        title="Cancel refund?"
        description="This will stop the refund from being processed. This action cannot be undone."
        confirmLabel="Cancel Refund"
        destructive
        loading={cancel.isPending}
        onConfirm={async () => {
          if (confirmId == null) return;
          try {
            await cancel.mutateAsync(confirmId);
            notify.success("Refund cancelled");
          } catch (e) {
            notify.error("Failed to cancel", e as Error);
          } finally {
            setConfirmId(null);
          }
        }}
      />
    </div>
  );
}
