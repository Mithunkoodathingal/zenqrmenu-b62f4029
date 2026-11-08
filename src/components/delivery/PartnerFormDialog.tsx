import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { notify } from "@/lib/notify";
import { PhotoInput } from "@/components/common/PhotoInput";
import { useSaveDeliveryPartner } from "@/hooks/useDeliveryPartners";
import { VEHICLE_TYPES, type PartnerFormInput, type VehicleType } from "@/lib/api/deliveryPartners";
import type { DeliveryPartner } from "@/components/common/DeliveryPartnerCard";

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
  });
  const set = <K extends keyof PartnerFormInput>(k: K, v: PartnerFormInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.first_name.trim()) return notify.error("First name is required");
    if (!form.phone.trim()) return notify.error("Phone is required");
    try {
      await save.mutateAsync({ id: partner?.id, payload: form });
      notify.success(partner ? "Partner updated" : "Partner added");
      onOpenChange(false);
    } catch (e) {
      notify.error("Save failed", e as Error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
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
