import { useMemo, useState } from "react";
import { usePaymentList } from "@live/hooks/usePayments";
import { DataTable, type Column } from "@live/components/common/DataTable";
import { SearchBar } from "@live/components/common/SearchBar";
import { StatusBadge } from "@live/components/common/StatusBadge";
import { Button } from "@live/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { PaymentDetailsModal, type PaymentRow } from "@live/components/payments/PaymentDetailsModal";
import { Eye, Receipt as ReceiptIcon, RefreshCcw } from "lucide-react";

const STATUSES = ["all", "created", "pending", "authorized", "paid", "failed", "cancelled", "refunded", "partially_refunded"];
const METHODS = ["all", "razorpay", "cash", "upi", "card", "netbanking", "wallet"];

export default function PaymentHistory() {
  const [status, setStatus] = useState("all");
  const [method, setMethod] = useState("all");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<PaymentRow | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const filters = useMemo(() => ({
    ...(status !== "all" && { status }),
    ...(method !== "all" && { method }),
    ...(q && { search: q }),
  }), [status, method, q]);

  const { data, isLoading } = usePaymentList(filters);
  const rows = (Array.isArray(data) ? data : (data as any)?.results ?? []) as PaymentRow[];

  const columns: Column<PaymentRow>[] = [
    { key: "id", header: "Transaction", cell: (r) => <span className="font-mono text-xs">{r.transaction_id ?? r.id}</span> },
    { key: "gw", header: "Gateway ID", cell: (r) => <span className="font-mono text-xs text-muted-foreground">{r.gateway_payment_id ?? "—"}</span> },
    { key: "cust", header: "Customer", cell: (r) => r.customer_name ?? "—" },
    { key: "order", header: "Order", cell: (r) => `#${r.order_id ?? "—"}` },
    { key: "amt", header: "Amount", cell: (r) => `${r.currency ?? "INR"} ${r.amount}` },
    { key: "status", header: "Status", cell: (r) => <StatusBadge kind="payment" value={r.status} /> },
    { key: "method", header: "Method", cell: (r) => <span className="capitalize">{r.method ?? "—"}</span> },
    { key: "created", header: "Created", cell: (r) => r.created_at ? new Date(r.created_at).toLocaleString() : "—" },
    { key: "actions", header: "Actions", cell: (r) => (
      <div className="flex gap-1">
        <Button size="icon" variant="ghost" onClick={() => { setSelected(r); setDetailsOpen(true); }}><Eye className="h-4 w-4" /></Button>
        <Button size="icon" variant="ghost" disabled={!r.receipt} onClick={() => { setSelected(r); setDetailsOpen(true); }}><ReceiptIcon className="h-4 w-4" /></Button>
        <Button size="icon" variant="ghost" disabled={r.status !== "paid"} onClick={() => { setSelected(r); setDetailsOpen(true); }}><RefreshCcw className="h-4 w-4" /></Button>
      </div>
    ) },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-heading">Payment History</h1>
        <p className="text-muted-foreground text-sm">All transactions across your restaurant.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <SearchBar value={q} onChange={setQ} placeholder="Search transaction, customer, order" />
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={method} onValueChange={setMethod}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Method" /></SelectTrigger>
          <SelectContent>{METHODS.map((m) => <SelectItem key={m} value={m} className="capitalize">{m}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={isLoading}
        emptyTitle="No payments yet"
        emptyDescription="Once customers pay online, transactions will appear here."
      />

      <PaymentDetailsModal payment={selected} open={detailsOpen} onOpenChange={setDetailsOpen} />
    </div>
  );
}
