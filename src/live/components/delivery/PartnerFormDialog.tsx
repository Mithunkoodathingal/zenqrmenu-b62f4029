import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@live/components/ui/dialog";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Button } from "@live/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { notify } from "@live/lib/notify";
import { PhotoInput } from "@live/components/common/PhotoInput";
import { useSaveDeliveryPartner } from "@live/hooks/useDeliveryPartners";
import { VEHICLE_TYPES, type PartnerFormInput, type VehicleType } from "@live/lib/api/deliveryPartners";
import type { DeliveryPartner } from "@live/components/common/DeliveryPartnerCard";
import { useBranches } from "@live/context/BranchContext";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  partner?: (DeliveryPartner & { raw?: any }) | null;
}

export function PartnerFormDialog({ open, onOpenChange, partner }: Props) {
  const save = useSaveDeliveryPartner();
  const raw = partner?.raw ?? {};
  const [form, setForm] = useState<PartnerFormInput>({
    first_name: raw.first_name ?? "",
    last_name: raw.last_name ?? "",
    phone: raw.phone ?? partner?.phone ?? "",
    email: raw.email ?? "",
    vehicle_type: (raw.vehicle_type as VehicleType) ?? "bike",
    vehicle_number: raw.vehicle_number ?? "",
    branch: raw.branch_id ? String(raw.branch_id) : "",
    pin: "",
  });
  const { branches, activeBranch, lockedBranch } = useBranches();
  const branchValue = form.branch || String(lockedBranch?.id ?? activeBranch?.id ?? "");
  const set = <K extends keyof PartnerFormInput>(k: K, v: PartnerFormInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.first_name.trim()) return notify.error("First name is required");
    if (!form.phone.trim()) return notify.error("Phone is required");
    if (form.pin && !/^\d{4}$/.test(form.pin)) return notify.error("The sign-in PIN must be exactly 4 digits");
    if (!raw.has_pin && !form.pin) return notify.error("Set a 4-digit PIN so this rider can sign in");
    try {
      await save.mutateAsync({ id: partner?.id, payload: { ...form, branch: branchValue } });
      notify.success(partner ? "Partner updated" : "Partner added");
      onOpenChange(false);
    } catch (e) {
      notify.error("Save failed", e as Error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{partner ? "Edit" : "Add"} Delivery Partner</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>First name *</Label><Input value={form.first_name} onChange={(e) => set("first_name", e.target.value)} /></div>
            <div><Label>Last name</Label><Input value={form.last_name} onChange={(e) => set("last_name", e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Phone *</Label><Input inputMode="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></div>
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Vehicle type</Label>
              <Select value={form.vehicle_type} onValueChange={(v) => set("vehicle_type", v as VehicleType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {VEHICLE_TYPES.map((v) => <SelectItem key={v} value={v} className="capitalize">{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Vehicle number</Label><Input placeholder="KA-05-XY-1234" value={form.vehicle_number} onChange={(e) => set("vehicle_number", e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Branch</Label>
              <Select value={branchValue} onValueChange={(v) => set("branch", v)} disabled={!!lockedBranch || branches.length < 2}>
                <SelectTrigger aria-label="Branch"><SelectValue placeholder="Branch" /></SelectTrigger>
                <SelectContent>{branches.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="rider-pin">Sign-in PIN (4 digits)</Label>
              <Input id="rider-pin" inputMode="numeric" maxLength={4} autoComplete="off" placeholder={raw.has_pin ? "•••• (unchanged)" : "e.g. 2468"}
                value={form.pin ?? ""} onChange={(e) => set("pin", e.target.value.replace(/\D/g, "").slice(0, 4))} />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">The rider signs in at /login → Staff with this phone number and PIN, and sees only the trips assigned to them.</p>
          <PhotoInput currentUrl={partner?.photoUrl} name={`${form.first_name} ${form.last_name ?? ""}`} onChange={(f) => set("photo", f)} />
          <p className="text-xs text-muted-foreground">Availability is switched on the partner card.</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="hero" onClick={submit} disabled={save.isPending}>{save.isPending ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
