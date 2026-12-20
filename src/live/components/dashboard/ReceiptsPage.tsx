import { useState } from "react";
import { useReceiptList } from "@live/hooks/usePayments";
import { DataTable, type Column } from "@live/components/common/DataTable";
import { Button } from "@live/components/ui/button";
import { Eye } from "lucide-react";
import { ReceiptPreviewModal } from "@live/components/payments/ReceiptPreviewModal";

interface ReceiptRow {
  id: string | number;
  invoice_number?: string;
  invoice_date?: string;
  customer_name?: string;
  order_id?: string | number;
  total?: number;
  currency?: string;
  download_count?: number;
  printed?: boolean;
  email_status?: string;
  whatsapp_status?: string;
  generated_at?: string;
}

export default function ReceiptsPage() {
  const { data, isLoading } = useReceiptList();
  const [selected, setSelected] = useState<ReceiptRow | null>(null);
  const [open, setOpen] = useState(false);

  const rows = (Array.isArray(data) ? data : (data as any)?.results ?? []) as ReceiptRow[];

  const columns: Column<ReceiptRow>[] = [
    { key: "inv", header: "Invoice #", cell: (r) => <span className="font-mono text-xs">{r.invoice_number ?? r.id}</span> },
    { key: "date", header: "Date", cell: (r) => r.invoice_date ? new Date(r.invoice_date).toLocaleDateString() : "—" },
    { key: "cust", header: "Customer", cell: (r) => r.customer_name ?? "—" },
    { key: "order", header: "Order", cell: (r) => `#${r.order_id ?? "—"}` },
    { key: "total", header: "Total", cell: (r) => `${r.currency ?? "INR"} ${r.total ?? 0}` },
    { key: "dl", header: "Downloads", cell: (r) => r.download_count ?? 0 },
    { key: "printed", header: "Printed", cell: (r) => (r.printed ? "Yes" : "No") },
    { key: "email", header: "Email", cell: (r) => r.email_status ?? "—" },
    { key: "wa", header: "WhatsApp", cell: (r) => r.whatsapp_status ?? "—" },
    { key: "gen", header: "Generated", cell: (r) => r.generated_at ? new Date(r.generated_at).toLocaleString() : "—" },
    { key: "actions", header: "", cell: (r) => (
      <Button size="icon" variant="ghost" onClick={() => { setSelected(r); setOpen(true); }}>
        <Eye className="h-4 w-4" />
      </Button>
    ) },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-heading">Receipt Center</h1>
        <p className="text-muted-foreground text-sm">Preview, download, print, email, or WhatsApp receipts.</p>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={isLoading}
        emptyTitle="No receipts yet"
        emptyDescription="Receipts are generated once a payment is completed."
      />

      <ReceiptPreviewModal open={open} onOpenChange={setOpen} receipt={selected} />
    </div>
  );
}
