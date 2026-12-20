import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Switch } from "@live/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@live/components/ui/dialog";
import { DataTable, type Column } from "@live/components/common/DataTable";
import { EmptyState } from "@live/components/common/EmptyState";
import { ErrorState } from "@live/components/common/ErrorState";
import { LoadingOverlay } from "@live/components/common/LoadingOverlay";
import { useCoupons, useDeleteCoupon, useSaveCoupon } from "@live/hooks/useCoupons";
import { notify } from "@live/lib/notify";
import { couponScheduleLabel, type Coupon, type CouponAudience, type CouponType } from "@live/lib/api/coupons";
import { Badge } from "@live/components/ui/badge";
import { Checkbox } from "@live/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { Eye, EyeOff } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { plannedApi } from "@live/lib/api/planned";

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
const AUDIENCE: Record<CouponAudience, { label: string; short: string; help: string }> = {
  everyone: { label: "Everyone", short: "Everyone", help: "Anyone can see it. Diners sign in to redeem." },
  signed_in: { label: "Signed-in diners only", short: "Members only", help: "Guests see a 'sign in to unlock' prompt; only signed-in diners see the code." },
  selected: { label: "Specific customers", short: "Personal", help: "Only the customers you pick can see and use it." },
};
/** ISO → value for <input type="datetime-local"> in the browser's own time zone. */
const toLocalInput = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

function ScheduleChip({ c }: { c: Coupon }) {
  const label = couponScheduleLabel(c);
  const cls =
    label.startsWith("Active") ? "bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300"
    : label.startsWith("Scheduled") ? "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300"
    : label === "Expired" ? "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300"
    : "bg-muted text-muted-foreground";
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>{label}</span>;
}

export default function CouponsManager() {
  const { data, isLoading, isError, refetch, isFetching } = useCoupons();
  const save = useSaveCoupon();
  const del = useDeleteCoupon();
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [open, setOpen] = useState(false);

  const cols: Column<Coupon>[] = [
    { key: "code", header: "Code", cell: (r) => (
      <div><span className="font-mono font-semibold">{r.code}</span>
        <div className="flex gap-1 mt-0.5 flex-wrap">
          {r.show_on_menu ? <Badge variant="secondary" className="text-[10px] font-normal"><Eye className="h-2.5 w-2.5 mr-0.5" />On menu</Badge> : <Badge variant="outline" className="text-[10px] font-normal"><EyeOff className="h-2.5 w-2.5 mr-0.5" />Hidden code</Badge>}
          {r.audience !== "everyone" && <Badge variant="outline" className="text-[10px] font-normal border-primary/40 text-primary">{AUDIENCE[r.audience ?? "everyone"].short}</Badge>}
        </div></div>) },
    { key: "type", header: "Type", cell: (r) => r.type === "percentage" ? `${r.value}%` : r.type === "flat" ? `₹${r.value}` : "BOGO" },
    { key: "min", header: "Min Order", cell: (r) => r.min_order_amount ? `₹${r.min_order_amount}` : "—" },
    { key: "usage", header: "Usage", cell: (r) => `${r.used_count ?? 0}${r.usage_limit ? `/${r.usage_limit}` : ""}` },
    { key: "schedule", header: "Schedule", cell: (r) => <ScheduleChip c={r} /> },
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
          <p className="text-sm text-muted-foreground">Percentage, flat, or BOGO. Choose who sees each offer, schedule dates and restrict days. Diners must sign in to redeem.</p>
        </div>
        <Button variant="hero" onClick={() => { setEditing(null); setOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> New Coupon
        </Button>
      </div>

      {isLoading ? <div className="py-16 text-center text-muted-foreground">Loading…</div>
        : !data?.length ? <EmptyState title="No coupons yet" description="Create your first promotion to attract more orders." />
        : <DataTable columns={cols} rows={data} rowKey={(r) => r.id} />}

      <CouponDialog key={editing?.id ?? `new-${open}`} open={open} onOpenChange={setOpen} coupon={editing}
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
  const [f, setF] = useState<Partial<Coupon>>(coupon ?? { type: "percentage", value: 10, is_active: true, applicable_days: [0,1,2,3,4,5,6], show_on_menu: true, audience: "everyone", customer_emails: [] });
  const customers = useQuery({ queryKey: ["marketing-customers"], queryFn: plannedApi.marketingCustomers, retry: false });
  const [emailDraft, setEmailDraft] = useState("");
  const emails = f.customer_emails ?? [];
  const addEmail = (e: string) => { const v = e.trim().toLowerCase(); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && !emails.includes(v)) setF({ ...f, customer_emails: [...emails, v] }); setEmailDraft(""); };
  const canSave = !!f.code?.trim() && (f.type === "bogo" || (f.value ?? 0) > 0) && (f.audience !== "selected" || emails.length > 0);
  const toggleDay = (d: number) => {
    const s = new Set(f.applicable_days ?? [0,1,2,3,4,5,6]);
    s.has(d) ? s.delete(d) : s.add(d);
    setF({ ...f, applicable_days: Array.from(s).sort() });
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{coupon ? "Edit" : "Create"} Coupon</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Code</Label><Input value={f.code ?? ""} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} /></div>
          <div><Label>Description</Label><Input value={f.description ?? ""} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Type</Label>
              <select className="w-full border rounded-md h-10 px-2 bg-background" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as CouponType })}>
                <option value="percentage">Percentage</option>
                <option value="flat">Flat ₹</option>
                <option value="bogo">Buy One Get One</option>
              </select>
            </div>
            <div><Label>Value</Label><Input type="number" value={f.value ?? 0} onChange={(e) => setF({ ...f, value: Number(e.target.value) })} disabled={f.type === "bogo"} /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Min Order (₹)</Label><Input type="number" value={f.min_order_amount ?? ""} onChange={(e) => setF({ ...f, min_order_amount: Number(e.target.value) || undefined })} /></div>
            <div><Label>Max Discount (₹)</Label><Input type="number" value={f.max_discount_amount ?? ""} onChange={(e) => setF({ ...f, max_discount_amount: Number(e.target.value) || undefined })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Usage Limit</Label><Input type="number" value={f.usage_limit ?? ""} onChange={(e) => setF({ ...f, usage_limit: Number(e.target.value) || undefined })} /></div>
            <div><Label>Per-user Limit</Label><Input type="number" value={f.per_user_limit ?? ""} onChange={(e) => setF({ ...f, per_user_limit: Number(e.target.value) || undefined })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Starts at</Label><Input type="datetime-local" value={toLocalInput(f.starts_at)} onChange={(e) => setF({ ...f, starts_at: e.target.value || null })} /></div>
            <div><Label>Expires at</Label><Input type="datetime-local" value={toLocalInput(f.expires_at)} onChange={(e) => setF({ ...f, expires_at: e.target.value || null })} /></div>
          </div>
          <div>
            <Label>Applicable days</Label>
            <div className="flex gap-1 mt-1">
              {DAY_LABELS.map((d, i) => {
                const active = (f.applicable_days ?? [0,1,2,3,4,5,6]).includes(i);
                return (
                  <button key={i} type="button" onClick={() => toggleDay(i)}
                    className={`w-8 h-8 rounded-full text-xs font-semibold border ${active ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground"}`}>
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="rounded-lg border p-3 space-y-3">
            <p className="text-sm font-semibold">Who can see it</p>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={f.show_on_menu !== false} onCheckedChange={(v) => setF({ ...f, show_on_menu: v === true })} aria-label="Show on menu" className="mt-0.5" />
              <span><span className="font-medium">Show on menu</span><br /><span className="text-xs text-muted-foreground">Untick to keep it a secret code you share yourself (e.g. by email).</span></span>
            </label>
            <div>
              <Label>Audience</Label>
              <Select value={f.audience ?? "everyone"} onValueChange={(v) => setF({ ...f, audience: v as CouponAudience })}>
                <SelectTrigger className="mt-1" aria-label="Audience"><SelectValue /></SelectTrigger>
                <SelectContent>{(Object.keys(AUDIENCE) as CouponAudience[]).map((a) => <SelectItem key={a} value={a}>{AUDIENCE[a].label}</SelectItem>)}</SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">{AUDIENCE[f.audience ?? "everyone"].help}</p>
            </div>
            {f.audience === "selected" && (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input placeholder="customer@email.com" value={emailDraft} onChange={(e) => setEmailDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addEmail(emailDraft); } }} />
                  <Button type="button" variant="outline" onClick={() => addEmail(emailDraft)}>Add</Button>
                </div>
                {!!customers.data?.length && (
                  <div className="flex flex-wrap gap-1">
                    {customers.data.filter((c) => !emails.includes(c.email.toLowerCase())).slice(0, 8).map((c) => (
                      <Button key={c.id} type="button" size="sm" variant="ghost" className="h-7 text-xs" onClick={() => addEmail(c.email)}><Plus className="h-3 w-3 mr-0.5" />{c.name}</Button>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-1">
                  {emails.map((e) => <Badge key={e} variant="secondary" className="gap-1">{e}<button type="button" aria-label={`Remove ${e}`} onClick={() => setF({ ...f, customer_emails: emails.filter((x) => x !== e) })}>×</button></Badge>)}
                  {!emails.length && <p className="text-xs text-destructive">Add at least one customer.</p>}
                </div>
              </div>
            )}
          </div>
          <label className="flex items-center gap-2">
            <Switch checked={!!f.is_active} onCheckedChange={(v) => setF({ ...f, is_active: v })} />
            <span className="text-sm">Active</span>
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="hero" disabled={!canSave} onClick={() => onSave(f)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
