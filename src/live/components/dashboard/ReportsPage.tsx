import { useEffect, useState } from "react";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { Card } from "@live/components/ui/card";
import { Switch } from "@live/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@live/components/ui/tabs";
import { reportsApi } from "@live/lib/api/reports";
import { scheduledReportsApi } from "@live/lib/api/scheduledReports";
import { notify } from "@live/lib/notify";
import { Download, Loader2, Plus, Trash2, CalendarClock } from "lucide-react";
import type {
  ReportFormat, ReportType, ReportFilters, ScheduledReport,
  ScheduleFrequency, ScheduleDestination,
} from "@live/lib/contracts/analyticsContracts";
import { AnalyticsTable, FilterToolbar, type AnalyticsColumn } from "@live/components/analytics";

const TYPES: { value: ReportType; label: string }[] = [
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

export default function ReportsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-heading">Reports Center</h1>
        <p className="text-muted-foreground text-sm">Export data as CSV, Excel, or PDF. Schedule recurring deliveries.</p>
      </div>

      <Tabs defaultValue="export" className="space-y-4">
        <TabsList>
          <TabsTrigger value="export">Export</TabsTrigger>
          <TabsTrigger value="scheduled">
            <CalendarClock className="h-3.5 w-3.5 mr-1.5" /> Scheduled
          </TabsTrigger>
        </TabsList>
        <TabsContent value="export"><ExportPanel /></TabsContent>
        <TabsContent value="scheduled"><ScheduledPanel /></TabsContent>
      </Tabs>
    </div>
  );
}

function ExportPanel() {
  const [type, setType] = useState<ReportType>("payments");
  const [format, setFormat] = useState<ReportFormat>("csv");
  const [filters, setFilters] = useState<ReportFilters>({});
  const [busy, setBusy] = useState(false);

  const update = <K extends keyof ReportFilters>(k: K, v: ReportFilters[K]) =>
    setFilters((f) => ({ ...f, [k]: v || undefined }));

  const download = async () => {
    setBusy(true);
    try {
      const blob = await reportsApi.download({ format, type, ...filters } as any);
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
    <Card className="p-4 space-y-4">
      <FilterToolbar>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 w-full">
          <div className="space-y-1">
            <Label className="text-xs">Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as ReportType)}>
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent>{TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Format</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as ReportFormat)}>
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">CSV</SelectItem>
                <SelectItem value="xlsx">Excel</SelectItem>
                <SelectItem value="pdf">PDF (placeholder)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">From</Label>
            <Input type="date" className="h-9" value={filters.from ?? ""} onChange={(e) => update("from", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">To</Label>
            <Input type="date" className="h-9" value={filters.to ?? ""} onChange={(e) => update("to", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Order Type</Label>
            <Select value={filters.order_type ?? ""} onValueChange={(v) => update("order_type", (v || undefined) as any)}>
              <SelectTrigger className="h-9"><SelectValue placeholder="Any" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="dinein">Dine-in</SelectItem>
                <SelectItem value="pickup">Pickup</SelectItem>
                <SelectItem value="delivery">Delivery</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Payment Method</Label>
            <Select value={filters.payment_method ?? ""} onValueChange={(v) => update("payment_method", (v || undefined) as any)}>
              <SelectTrigger className="h-9"><SelectValue placeholder="Any" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="razorpay">Razorpay</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="cod">COD</SelectItem>
                <SelectItem value="upi">UPI</SelectItem>
                <SelectItem value="wallet">Wallet</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Branch ID</Label>
            <Input className="h-9" placeholder="All" value={filters.branch_id ?? ""} onChange={(e) => update("branch_id", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Customer</Label>
            <Input className="h-9" placeholder="Customer ID" value={filters.customer_id ?? ""} onChange={(e) => update("customer_id", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Delivery Partner</Label>
            <Input className="h-9" placeholder="Partner ID" value={filters.delivery_partner_id ?? ""} onChange={(e) => update("delivery_partner_id", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Staff</Label>
            <Input className="h-9" placeholder="Staff ID" value={filters.staff_id ?? ""} onChange={(e) => update("staff_id", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Coupon</Label>
            <Input className="h-9" placeholder="Code" value={filters.coupon_code ?? ""} onChange={(e) => update("coupon_code", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Category / Item</Label>
            <Input className="h-9" placeholder="Item / Category ID" value={filters.menu_item_id ?? ""} onChange={(e) => update("menu_item_id", e.target.value)} />
          </div>
        </div>
      </FilterToolbar>

      <Button onClick={download} disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
        Export Report
      </Button>
    </Card>
  );
}

function ScheduledPanel() {
  const [items, setItems] = useState<ScheduledReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [type, setType] = useState<ReportType>("sales");
  const [format, setFormat] = useState<ReportFormat>("csv");
  const [frequency, setFrequency] = useState<ScheduleFrequency>("weekly");
  const [destination, setDestination] = useState<ScheduleDestination>("email");
  const [email, setEmail] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const data = await scheduledReportsApi.list();
      setItems(data ?? []);
    } catch {
      // Endpoint not yet available — keep list empty.
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    setCreating(true);
    try {
      await scheduledReportsApi.create({ type, format, frequency, destination, email: destination === "email" ? email : undefined, enabled: true });
      notify.success("Scheduled report created");
      await load();
    } catch (e) {
      notify.error("Failed to create schedule", e as Error);
    } finally {
      setCreating(false);
    }
  };

  const toggle = async (row: ScheduledReport) => {
    try {
      await scheduledReportsApi.update(row.id, { enabled: !row.enabled });
      setItems((prev) => prev.map((r) => (r.id === row.id ? { ...r, enabled: !row.enabled } : r)));
    } catch (e) {
      notify.error("Failed to update", e as Error);
    }
  };

  const remove = async (row: ScheduledReport) => {
    try {
      await scheduledReportsApi.remove(row.id);
      setItems((prev) => prev.filter((r) => r.id !== row.id));
    } catch (e) {
      notify.error("Failed to delete", e as Error);
    }
  };

  const cols: AnalyticsColumn<ScheduledReport>[] = [
    { key: "type", header: "Type" },
    { key: "format", header: "Format", render: (r) => r.format.toUpperCase() },
    { key: "frequency", header: "Frequency" },
    { key: "destination", header: "Destination", render: (r) => r.destination === "email" ? `${r.email}` : "Download" },
    { key: "enabled", header: "Enabled", align: "center", render: (r) => <Switch checked={r.enabled} onCheckedChange={() => toggle(r)} /> },
    { key: "actions", header: "", align: "right", render: (r) => (
      <Button variant="ghost" size="icon" onClick={() => remove(r)} aria-label="Delete">
        <Trash2 className="h-4 w-4" />
      </Button>
    ) },
  ];

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Plus className="h-4 w-4 text-primary" />
          <h3 className="font-semibold text-sm">New Schedule</h3>
          <span className="ml-auto text-[11px] text-muted-foreground">UI only — backend integration pending. TODO(backend-contract)</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1">
            <Label className="text-xs">Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as ReportType)}>
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent>{TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Format</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as ReportFormat)}>
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">CSV</SelectItem>
                <SelectItem value="xlsx">Excel</SelectItem>
                <SelectItem value="pdf">PDF</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Frequency</Label>
            <Select value={frequency} onValueChange={(v) => setFrequency(v as ScheduleFrequency)}>
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Destination</Label>
            <Select value={destination} onValueChange={(v) => setDestination(v as ScheduleDestination)}>
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="download">Download</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {destination === "email" && (
            <div className="space-y-1">
              <Label className="text-xs">Email</Label>
              <Input type="email" className="h-9" placeholder="ops@restaurant.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          )}
        </div>
        <Button onClick={create} disabled={creating || (destination === "email" && !email)}>
          {creating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
          Add Schedule
        </Button>
      </Card>

      <AnalyticsTable
        title="Active Schedules"
        columns={cols}
        rows={items}
        loading={loading}
        emptyLabel="No scheduled reports yet"
      />
    </div>
  );
}
