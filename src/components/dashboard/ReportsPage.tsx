import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { reportsApi } from "@/lib/api/reports";
import { notify } from "@/lib/notify";
import { Download, Loader2 } from "lucide-react";

const TYPES = [
  { v: "payments", label: "Payments" },
  { v: "refunds", label: "Refunds" },
  { v: "orders", label: "Orders" },
  { v: "sales", label: "Sales Summary" },
  { v: "tax", label: "Tax Summary" },
];

export default function ReportsPage() {
  const [type, setType] = useState("payments");
  const [format, setFormat] = useState<"csv" | "xlsx" | "pdf">("csv");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);

  const download = async () => {
    setBusy(true);
    try {
      const blob = await reportsApi.download({ format, type, from: from || undefined, to: to || undefined });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${type}-${new Date().toISOString().slice(0, 10)}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      notify.success("Report downloaded");
    } catch (e) {
      notify.error("Export failed", e as Error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold font-heading">Reports</h1>
        <p className="text-muted-foreground text-sm">Export data as CSV, Excel, or PDF.</p>
      </div>

      <div className="rounded-lg border p-4 space-y-4 bg-card">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label>Report Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{TYPES.map((t) => <SelectItem key={t.v} value={t.v}>{t.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Format</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as any)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">CSV</SelectItem>
                <SelectItem value="xlsx">Excel</SelectItem>
                <SelectItem value="pdf">PDF (placeholder)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>From</Label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>To</Label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        <Button onClick={download} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
          Export Report
        </Button>
      </div>
    </div>
  );
}
