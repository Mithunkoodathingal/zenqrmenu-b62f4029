import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@live/components/ui/avatar";
import { PhotoInput } from "@live/components/common/PhotoInput";
import { Plus, Activity } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Switch } from "@live/components/ui/switch";
import { Card } from "@live/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@live/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@live/components/ui/tabs";
import { DataTable, type Column } from "@live/components/common/DataTable";
import { EmptyState } from "@live/components/common/EmptyState";
import { ErrorState } from "@live/components/common/ErrorState";
import { LoadingOverlay } from "@live/components/common/LoadingOverlay";
import { useDeleteStaff, useSaveStaff, useSetShift, useStaff, useStaffActivity } from "@live/hooks/useStaff";
import { STAFF_ROLES, STAFF_ROLE_PERMISSIONS, type ShiftStatus, type StaffMember, type StaffRole } from "@live/lib/api/staff";
import { notify } from "@live/lib/notify";
import { useBranches } from "@live/context/BranchContext";
import { KeyRound } from "lucide-react";

const ROLES: readonly StaffRole[] = STAFF_ROLES;
const roleLabel = (r: string) => r.replace(/_/g, " ");

function ShiftPill({ s }: { s?: ShiftStatus }) {
  const map: Record<ShiftStatus, [string, string]> = {
    on_shift: ["On shift", "bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300"],
    on_break: ["On break", "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300"],
    off_shift: ["Off shift", "bg-muted text-muted-foreground"],
  };
  const [label, cls] = map[s ?? "off_shift"];
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>{label}</span>;
}

export default function StaffManager() {
  const { data, isLoading, isError, refetch, isFetching } = useStaff();
  const save = useSaveStaff();
  const del = useDeleteStaff();
  const shift = useSetShift();
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [open, setOpen] = useState(false);
  const [activityFor, setActivityFor] = useState<StaffMember | null>(null);
  const activity = useStaffActivity(activityFor?.id);

  const cols: Column<StaffMember>[] = [
    { key: "name", header: "Name", cell: (r) => (
      <span className="flex items-center gap-2">
        <Avatar className="h-8 w-8">
          {r.photo_url && <AvatarImage src={r.photo_url} alt={`${r.name} photo`} className="object-cover" />}
          <AvatarFallback className="text-xs bg-primary/10 text-primary">{r.name.split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase()}</AvatarFallback>
        </Avatar>
        <span className="font-medium">{r.name}</span>
      </span>
    ) },
    { key: "role", header: "Role", cell: (r) => <span className="capitalize">{roleLabel(r.role)}</span> },
    { key: "branch", header: "Branch", cell: (r) => r.branch_name ?? "All branches" },
    { key: "login", header: "Sign-in", cell: (r) => (
      <span className="inline-flex items-center gap-1 text-xs">
        <KeyRound className={`h-3.5 w-3.5 ${r.has_pin || r.has_password ? "text-primary" : "text-muted-foreground"}`} />
        {r.has_pin || r.has_password ? [r.has_pin && "PIN", r.has_password && "Password"].filter(Boolean).join(" + ") : "Not set"}
      </span>
    ) },
    { key: "email", header: "Email", cell: (r) => r.email ?? "—" },
    { key: "phone", header: "Phone", cell: (r) => r.phone ?? "—" },
    { key: "shift", header: "Shift",
      cell: (r) => (
        <div className="flex items-center gap-2">
          <ShiftPill s={r.shift_status} />
          <select
            className="text-xs border rounded-md h-7 px-1 bg-background capitalize"
            value={r.shift_status ?? "off_shift"}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => shift.mutate({ id: r.id, status: e.target.value as ShiftStatus })}
          >
            <option value="on_shift">on shift</option>
            <option value="on_break">on break</option>
            <option value="off_shift">off shift</option>
          </select>
        </div>
      ),
    },
    { key: "active", header: "Active", cell: (r) => <Switch checked={r.is_active} onCheckedChange={(v) => save.mutate({ id: r.id, payload: { is_active: v } })} /> },
    { key: "last", header: "Last active", cell: (r) => r.last_active_at ? new Date(r.last_active_at).toLocaleString() : "—" },
    {
      key: "actions", header: "", cell: (r) => (
        <div className="flex gap-1 justify-end">
          <Button size="sm" variant="ghost" title="Activity" onClick={(e) => { e.stopPropagation(); setActivityFor(r); }}>
            <Activity className="h-3.5 w-3.5" />
          </Button>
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
      <Tabs defaultValue="members">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-2xl font-bold font-heading">Staff</h1>
            <p className="text-sm text-muted-foreground">Roles, branches, sign-in details, shifts, and login history.</p>
          </div>
          <div className="flex items-center gap-2">
            <TabsList>
              <TabsTrigger value="members">Members</TabsTrigger>
              <TabsTrigger value="activity">Login activity</TabsTrigger>
            </TabsList>
            <Button variant="hero" onClick={() => { setEditing(null); setOpen(true); }}>
              <Plus className="h-4 w-4 mr-1" /> Add Staff
            </Button>
          </div>
        </div>

        <TabsContent value="members" className="mt-4">
          {isLoading ? <div className="py-16 text-center text-muted-foreground">Loading…</div>
            : !data?.length ? <EmptyState title="No staff yet" description="Add owners, managers, cashiers, kitchen or delivery members." />
            : <DataTable columns={cols} rows={data} rowKey={(r) => r.id} />}
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <ActivityFeed staffId={undefined} />
        </TabsContent>
      </Tabs>

      <StaffDialog key={editing?.id ?? "new"} open={open} onOpenChange={setOpen} member={editing}
        onSave={(p) => save.mutateAsync({ id: editing?.id, payload: p }).then(() => {
          notify.success("Saved"); setOpen(false);
        }).catch((e) => notify.error("Failed", e))} />

      <Dialog open={!!activityFor} onOpenChange={(v) => !v && setActivityFor(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Activity — {activityFor?.name}</DialogTitle></DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto space-y-2">
            {activity.data?.length ? activity.data.map((a) => (
              <Card key={a.id} className="p-3 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium capitalize">{a.action.replace(/_/g, " ")}</span>
                  <span className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString()}</span>
                </div>
                {a.ip_address && <div className="text-xs text-muted-foreground">{a.ip_address}</div>}
              </Card>
            )) : <p className="text-sm text-muted-foreground py-4 text-center">No activity recorded.</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ActivityFeed({ staffId }: { staffId?: string | number }) {
  const activity = useStaffActivity(staffId);
  if (!activity.data?.length)
    return <EmptyState title="No login activity yet" description="Logins, logouts, and shift changes will appear here." />;
  return (
    <div className="space-y-2">
      {activity.data.map((a) => (
        <Card key={a.id} className="p-3 flex justify-between text-sm">
          <div>
            <div className="font-medium">{a.staff_name}</div>
            <div className="text-xs text-muted-foreground capitalize">{a.action.replace(/_/g, " ")}{a.ip_address ? ` · ${a.ip_address}` : ""}</div>
          </div>
          <span className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString()}</span>
        </Card>
      ))}
    </div>
  );
}

function StaffDialog({ open, onOpenChange, member, onSave }: {
  open: boolean; onOpenChange: (v: boolean) => void; member: StaffMember | null;
  onSave: (p: Partial<StaffMember>) => void;
}) {
  const [f, setF] = useState<Partial<StaffMember>>(
    member
      ? { first_name: member.first_name, last_name: member.last_name, employee_id: member.employee_id,
          phone: member.phone, email: member.email ?? "", role: member.role, is_active: member.is_active, branch_id: member.branch_id ?? null }
      : { role: "cashier", is_active: true, country_code: "+91", first_name: "", last_name: "", employee_id: "", phone: "", email: "" },
  );
  const { branches, activeBranch, lockedBranch } = useBranches();
  const branchValue = f.branch_id === undefined ? String(activeBranch?.id ?? "") : f.branch_id === null ? "all" : String(f.branch_id);
  // Managers and the like need a password; quick roles sign in on shared tablets and phones with a PIN.
  const needsSecret = !member || (!member.has_pin && !member.has_password);
  const submit = () => {
    if ((f.first_name ?? "").trim().length < 2) return notify.error("First name must be at least 2 characters");
    if ((f.employee_id ?? "").trim().length < 2) return notify.error("Employee ID is required (min 2 characters)");
    if (((f.phone ?? "").match(/\d/g) ?? []).length < 8) return notify.error("Enter a valid phone number (8+ digits)");
    if (f.pin && !/^\d{4}$/.test(f.pin)) return notify.error("The quick-access PIN must be exactly 4 digits");
    if (f.password && f.password.length < 8) return notify.error("The password must be at least 8 characters");
    if (needsSecret && !f.pin && !f.password) return notify.error("Set a 4-digit PIN or a password so this person can sign in");
    onSave({ ...f, branch_id: branchValue === "all" ? null : branchValue });
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{member ? "Edit" : "Add"} Staff Member</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <PhotoInput currentUrl={member?.photo_url} name={`${f.first_name ?? ""} ${f.last_name ?? ""}`} onChange={(file) => setF({ ...f, photo: file })} />
          <div className="grid grid-cols-2 gap-2">
            <div><Label>First name *</Label><Input value={f.first_name ?? ""} onChange={(e) => setF({ ...f, first_name: e.target.value })} /></div>
            <div><Label>Last name</Label><Input value={f.last_name ?? ""} onChange={(e) => setF({ ...f, last_name: e.target.value })} /></div>
          </div>
          <div><Label>Employee ID *</Label><Input placeholder="EMP001" value={f.employee_id ?? ""} onChange={(e) => setF({ ...f, employee_id: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Email</Label><Input type="email" value={f.email ?? ""} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
            <div><Label>Phone *</Label><Input value={f.phone ?? ""} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <div>
            <Label>Role</Label>
            <select className="w-full border rounded-md h-10 px-2 bg-background capitalize" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as StaffRole })}>
              {ROLES.map((r) => <option key={r} value={r}>{roleLabel(r)}</option>)}
            </select>
            {f.role && (
              <p className="text-xs text-muted-foreground mt-1">
                Permissions: {(STAFF_ROLE_PERMISSIONS[f.role as StaffRole] ?? []).join(", ")}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="staff-branch">Assigned branch</Label>
            <select id="staff-branch" className="w-full border rounded-md h-10 px-2 bg-background" value={branchValue} disabled={!!lockedBranch}
              onChange={(e) => setF({ ...f, branch_id: e.target.value === "all" ? null : e.target.value })}>
              {!lockedBranch && <option value="all">All branches</option>}
              {branches.map((b) => <option key={b.id} value={String(b.id)}>{b.name}</option>)}
            </select>
            <p className="text-xs text-muted-foreground mt-1">They only see orders, tables, stock and reviews of this branch.</p>
          </div>
          <fieldset className="rounded-md border p-3 space-y-2">
            <legend className="px-1 text-sm font-medium">Sign-in details</legend>
            <p className="text-xs text-muted-foreground">
              They sign in at <span className="font-mono">/login</span> → Staff, using their phone number or employee ID.
              {member && (member.has_pin || member.has_password) ? " Leave blank to keep the current PIN or password." : ""}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="staff-pin">4-digit PIN</Label>
                <Input id="staff-pin" inputMode="numeric" maxLength={4} autoComplete="off" placeholder={member?.has_pin ? "••••" : "e.g. 4821"}
                  value={f.pin ?? ""} onChange={(e) => setF({ ...f, pin: e.target.value.replace(/\D/g, "").slice(0, 4) })} />
              </div>
              <div>
                <Label htmlFor="staff-password">Password</Label>
                <Input id="staff-password" type="password" autoComplete="new-password" placeholder={member?.has_password ? "••••••••" : "8+ characters"}
                  value={f.password ?? ""} onChange={(e) => setF({ ...f, password: e.target.value })} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">A PIN is quick for kitchen screens and counters; add a password for managers.</p>
          </fieldset>
          <label className="flex items-center gap-2">
            <Switch checked={!!f.is_active} onCheckedChange={(v) => setF({ ...f, is_active: v })} />
            <span className="text-sm">Active</span>
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="hero" onClick={submit}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
