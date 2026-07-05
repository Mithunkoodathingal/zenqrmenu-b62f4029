import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DataTable, type Column } from "@/components/common/DataTable";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingOverlay } from "@/components/common/LoadingOverlay";
import { useCoupons, useDeleteCoupon, useSaveCoupon } from "@/hooks/useCoupons";
import { notify } from "@/lib/notify";
import type { Coupon } from "@/lib/api/coupons";

export default function CouponsManager() {
  const { data, isLoading, isError, refetch, isFetching } = useCoupons();
  const save = useSaveCoupon();
  const del = useDeleteCoupon();
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [open, setOpen] = useState(false);

  const cols: Column<Coupon>[] = [
    { key: "code", header: "Code", cell: (r) => <span className="font-mono font-semibold">{r.code}</span> },
    { key: "type", header: "Type", cell: (r) => r.type === "percentage" ? `${r.value}%` : `₹${r.value}` },
    { key: "min", header: "Min Order", cell: (r) => r.min_order_amount ? `₹${r.min_order_amount}` : "—" },
    { key: "usage", header: "Usage", cell: (r) => `${r.used_count ?? 0}${r.usage_limit ? `/${r.usage_limit}` : ""}` },
    { key: "expiry", header: "Expires", cell: (r) => r.expires_at ? new Date(r.expires_at).toLocaleDateString() : "—" },
    {
      key: "active", header: "Active",
      cell: (r) => <Switch checked={r.is_active} onCheckedChange={(v) => save.mutate({ id: r.id, payload: { is_active: v } })} />,
    },
    {
      key: "actions", header: "", cell: (r) => (
        <div className="flex gap-1 justify-end">
          <Button size="sm" variant="outline" onClick={() => { setEditing(r); setOpen(true); }}>Edit</Button>
          <Button size="sm" variant="destructive" onClick={async () => {
            if (!confirm("Delete this coupon?")) return;
            try { await del.mutateAsync(r.id); notify.success("Deleted"); } catch (e) { notify.error("Failed", e as Error); }
          }}>Delete</Button>
        </div>
      ),
    },
  ];

  if (isError) return <ErrorState title="Failed to load coupons" onRetry={() => refetch()} />;

  return (
    <div className="relative space-y-4">
      {isFetching && <LoadingOverlay />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-heading">Coupons & Promotions</h1>
          <p className="text-sm text-muted-foreground">Create discounts, set limits, and control expiry.</p>
        </div>
        <Button variant="hero" onClick={() => { setEditing(null); setOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> New Coupon
        </Button>
      </div>

      {isLoading ? <div className="py-16 text-center text-muted-foreground">Loading…</div>
        : !data?.length ? <EmptyState title="No coupons yet" description="Create your first promotion to attract more orders." />
        : <DataTable columns={cols} rows={data} rowKey={(r) => r.id} />}

      <CouponDialog open={open} onOpenChange={setOpen} coupon={editing}
        onSave={(payload) => save.mutateAsync({ id: editing?.id, payload }).then(() => {
          notify.success("Saved"); setOpen(false);
        }).catch((e) => notify.error("Failed", e))} />
    </div>
  );
}

function CouponDialog({ open, onOpenChange, coupon, onSave }: {
  open: boolean; onOpenChange: (v: boolean) => void;
  coupon: Coupon | null; onSave: (p: Partial<Coupon>) => void;
}) {
  const [f, setF] = useState<Partial<Coupon>>(coupon ?? { type: "percentage", value: 10, is_active: true });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{coupon ? "Edit" : "Create"} Coupon</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Code</Label><Input value={f.code ?? ""} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} /></div>
          <div><Label>Description</Label><Input value={f.description ?? ""} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Type</Label>
              <select className="w-full border rounded-md h-10 px-2 bg-background" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as any })}>
                <option value="percentage">Percentage</option>
                <option value="flat">Flat</option>
              </select>
            </div>
            <div><Label>Value</Label><Input type="number" value={f.value ?? 0} onChange={(e) => setF({ ...f, value: Number(e.target.value) })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Min Order (₹)</Label><Input type="number" value={f.min_order_amount ?? ""} onChange={(e) => setF({ ...f, min_order_amount: Number(e.target.value) || undefined })} /></div>
            <div><Label>Max Discount (₹)</Label><Input type="number" value={f.max_discount_amount ?? ""} onChange={(e) => setF({ ...f, max_discount_amount: Number(e.target.value) || undefined })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Usage Limit</Label><Input type="number" value={f.usage_limit ?? ""} onChange={(e) => setF({ ...f, usage_limit: Number(e.target.value) || undefined })} /></div>
            <div><Label>Expires</Label><Input type="date" value={f.expires_at?.slice(0, 10) ?? ""} onChange={(e) => setF({ ...f, expires_at: e.target.value })} /></div>
          </div>
          <label className="flex items-center gap-2">
            <Switch checked={!!f.is_active} onCheckedChange={(v) => setF({ ...f, is_active: v })} />
            <span className="text-sm">Active</span>
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="hero" onClick={() => onSave(f)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
