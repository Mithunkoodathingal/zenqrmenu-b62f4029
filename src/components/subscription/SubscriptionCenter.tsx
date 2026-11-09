import { useQuery } from "@tanstack/react-query";
import { Crown, Calendar, QrCode, Utensils, HardDrive, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { StatCard } from "@/components/common/StatCard";
import { subscriptionCenterApi } from "@/lib/api/subscriptionCenter";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DataTable, type Column } from "@/components/common/DataTable";
import type { Invoice } from "@/lib/api/subscriptionCenter";

export default function SubscriptionCenter() {
  const plan = useQuery({ queryKey: ["currentPlan"], queryFn: subscriptionCenterApi.currentPlan, retry: false });
  const usage = useQuery({ queryKey: ["planUsage"], queryFn: subscriptionCenterApi.usage, retry: false });
  const invoices = useQuery({ queryKey: ["planInvoices"], queryFn: subscriptionCenterApi.invoices, retry: false });

  const u = usage.data;
  const invoiceCols: Column<Invoice>[] = [
    { key: "number", header: "Invoice", cell: (r) => <span className="font-mono">{r.number}</span> },
    { key: "issued", header: "Date", cell: (r) => new Date(r.issued_at).toLocaleDateString() },
    { key: "amount", header: "Amount", cell: (r) => `${r.currency} ${r.amount.toFixed(2)}` },
    { key: "status", header: "Status", cell: (r) => <StatusBadge kind="payment" value={r.status === "paid" ? "paid" : r.status} /> },
    { key: "pdf", header: "", cell: (r) => r.pdf_url ? <a href={r.pdf_url} target="_blank" rel="noreferrer" className="text-primary text-sm underline">PDF</a> : null },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-heading flex items-center gap-2"><Crown className="h-5 w-5 text-primary" /> Subscription Center</h1>
        <p className="text-sm text-muted-foreground">Plan details, usage, and billing history.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <StatCard label="Current Plan"   value={plan.data?.plan ? plan.data.plan.toUpperCase() : "—"} icon={Crown} />
        <StatCard label="Days Remaining" value={plan.data?.days_remaining ?? "—"}                     icon={Calendar} />
        <StatCard label="Renews On"      value={plan.data?.renews_at ? new Date(plan.data.renews_at).toLocaleDateString() : "—"} icon={Calendar} />
      </div>

      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">Feature Usage</h3>
          <Link to="/pricing"><Button variant="hero" size="sm"><Sparkles className="h-4 w-4 mr-1" /> Upgrade Plan</Button></Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UsageBar icon={<QrCode className="h-4 w-4" />} label="QR Codes" used={u?.qr_codes.used} limit={u?.qr_codes.limit} />
          <UsageBar icon={<Utensils className="h-4 w-4" />} label="Tables" used={u?.tables.used} limit={u?.tables.limit} />
          <UsageBar icon={<Utensils className="h-4 w-4" />} label="Menu Items" used={u?.menu_items.used} limit={u?.menu_items.limit} />
          <UsageBar icon={<HardDrive className="h-4 w-4" />} label="Storage (MB)" used={u?.storage.used_mb} limit={u?.storage.limit_mb} />
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="font-semibold mb-3">Payment History</h3>
        {invoices.data?.length
          ? <DataTable columns={invoiceCols} rows={invoices.data} rowKey={(r) => r.id} />
          : <p className="text-sm text-muted-foreground">No invoices yet.</p>}
      </Card>

      <Card className="p-4 flex flex-wrap gap-2 justify-end">
        <Link to="/pricing"><Button variant="outline">Change Plan</Button></Link>
        <Button variant="destructive" onClick={async () => {
          if (!confirm("Cancel your subscription at end of billing period?")) return;
          try { await subscriptionCenterApi.cancel(); alert("Cancellation scheduled."); } catch { alert("Failed."); }
        }}>Cancel Subscription</Button>
      </Card>
    </div>
  );
}

function UsageBar({ icon, label, used, limit }: { icon: React.ReactNode; label: string; used?: number; limit?: number | null }) {
  const unlimited = used != null && !limit;
  const pct = limit && limit > 0 && used != null ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="inline-flex items-center gap-1">{icon} {label}</span>
        <span className="text-muted-foreground">{used ?? "—"} / {unlimited ? "Unlimited" : limit ?? "—"}</span>
      </div>
      <Progress value={pct} />
    </div>
  );
}
