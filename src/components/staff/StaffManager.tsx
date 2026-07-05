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
import { useDeleteStaff, useSaveStaff, useStaff } from "@/hooks/useStaff";
import { STAFF_ROLE_PERMISSIONS, type StaffMember, type StaffRole } from "@/lib/api/staff";
import { notify } from "@/lib/notify";

const ROLES: StaffRole[] = ["owner", "manager", "cashier", "kitchen", "delivery"];

export default function StaffManager() {
  const { data, isLoading, isError, refetch, isFetching } = useStaff();
  const save = useSaveStaff();
  const del = useDeleteStaff();
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [open, setOpen] = useState(false);

  const cols: Column<StaffMember>[] = [
    { key: "name", header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
    { key: "role", header: "Role", cell: (r) => <span className="capitalize">{r.role}</span> },
    { key: "email", header: "Email", cell: (r) => r.email ?? "—" },
    { key: "phone", header: "Phone", cell: (r) => r.phone ?? "—" },
    { key: "active", header: "Active", cell: (r) => <Switch checked={r.is_active} onCheckedChange={(v) => save.mutate({ id: r.id, payload: { is_active: v } })} /> },
    { key: "last", header: "Last active", cell: (r) => r.last_active_at ? new Date(r.last_active_at).toLocaleString() : "—" },
    {
      key: "actions", header: "", cell: (r) => (
        <div className="flex gap-1 justify-end">
          <Button size="sm" variant="outline" onClick={() => { setEditing(r); setOpen(true); }}>Edit</Button>
          <Button size="sm" variant="destructive" onClick={async () => {
            if (!confirm("Remove this staff member?")) return;
            try { await del.mutateAsync(r.id); notify.success("Removed"); } catch (e) { notify.error("Failed", e as Error); }
          }}>Delete</Button>
        </div>
      ),
    },
  ];

  if (isError) return <ErrorState title="Failed to load staff" onRetry={() => refetch()} />;

  return (
    <div className="relative space-y-4">
      {isFetching && <LoadingOverlay />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-heading">Staff</h1>
          <p className="text-sm text-muted-foreground">Manage roles and access. Owner / Manager / Cashier / Kitchen / Delivery.</p>
        </div>
        <Button variant="hero" onClick={() => { setEditing(null); setOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Staff
        </Button>
      </div>

      {isLoading ? <div className="py-16 text-center text-muted-foreground">Loading…</div>
        : !data?.length ? <EmptyState title="No staff yet" description="Add owners, managers, cashiers, kitchen or delivery members." />
        : <DataTable columns={cols} rows={data} rowKey={(r) => r.id} />}

      <StaffDialog open={open} onOpenChange={setOpen} member={editing}
        onSave={(p) => save.mutateAsync({ id: editing?.id, payload: p }).then(() => {
          notify.success("Saved"); setOpen(false);
        }).catch((e) => notify.error("Failed", e))} />
    </div>
  );
}

function StaffDialog({ open, onOpenChange, member, onSave }: {
  open: boolean; onOpenChange: (v: boolean) => void; member: StaffMember | null;
  onSave: (p: Partial<StaffMember>) => void;
}) {
  const [f, setF] = useState<Partial<StaffMember>>(member ?? { role: "cashier", is_active: true });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{member ? "Edit" : "Add"} Staff Member</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Name</Label><Input value={f.name ?? ""} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Email</Label><Input type="email" value={f.email ?? ""} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
            <div><Label>Phone</Label><Input value={f.phone ?? ""} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <div>
            <Label>Role</Label>
            <select className="w-full border rounded-md h-10 px-2 bg-background capitalize" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as StaffRole })}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            {f.role && (
              <p className="text-xs text-muted-foreground mt-1">
                Permissions: {STAFF_ROLE_PERMISSIONS[f.role as StaffRole].join(", ")}
              </p>
            )}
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
