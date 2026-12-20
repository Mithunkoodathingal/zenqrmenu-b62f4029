import { useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@live/components/ui/dialog";
import { Button } from "@live/components/ui/button";
import { Label } from "@live/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { Download, Loader2 } from "lucide-react";
import { reportsApi } from "@live/lib/api/reports";
import { notify } from "@live/lib/notify";
import type { ReportFormat, ReportType, ReportFilters } from "@live/lib/contracts/analyticsContracts";

interface Props {
  defaultType?: ReportType;
  filters?: ReportFilters;
  trigger?: React.ReactNode;
  types?: { value: ReportType; label: string }[];
}

const DEFAULT_TYPES: { value: ReportType; label: string }[] = [
  { value: "payments", label: "Payments" },
  { value: "refunds", label: "Refunds" },
  { value: "orders", label: "Orders" },
  { value: "sales", label: "Sales Summary" },
  { value: "tax", label: "Tax Summary" },
  { value: "customers", label: "Customers" },
  { value: "delivery", label: "Delivery" },
  { value: "staff", label: "Staff" },
  { value: "coupons", label: "Coupons" },
  { value: "menu", label: "Menu" },
];

/** Reusable export dialog — reuses the centralized reportsApi. */
export function ExportDialog({ defaultType = "orders", filters, trigger, types = DEFAULT_TYPES }: Props) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<ReportType>(defaultType);
  const [format, setFormat] = useState<ReportFormat>("csv");
  const [busy, setBusy] = useState(false);

  const download = async () => {
    setBusy(true);
    try {
      const blob = await reportsApi.download({ format, type, ...(filters as any) });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${type}-${new Date().toISOString().slice(0, 10)}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      notify.success("Report downloaded");
      setOpen(false);
    } catch (e) {
      notify.error("Export failed", e as Error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="sm" variant="outline">
            <Download className="h-4 w-4 mr-2" /> Export
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Export Report</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as ReportType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {types.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Format</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as ReportFormat)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">CSV</SelectItem>
                <SelectItem value="xlsx">Excel</SelectItem>
                <SelectItem value="pdf">PDF (placeholder)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={download} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
            Download
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
