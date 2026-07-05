import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { notify } from "@/lib/notify";
import { useSaveDeliveryPartner } from "@/hooks/useDeliveryPartners";
import type { DeliveryPartner } from "@/components/common/DeliveryPartnerCard";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  partner?: DeliveryPartner | null;
}

export function PartnerFormDialog({ open, onOpenChange, partner }: Props) {
  const save = useSaveDeliveryPartner();
  const [form, setForm] = useState<Partial<DeliveryPartner>>(partner ?? { available: true, status: "offline" });
  const set = <K extends keyof DeliveryPartner>(k: K, v: DeliveryPartner[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.name?.trim()) return notify.error("Name required");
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
          <div><Label>Name</Label><Input value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} /></div>
          <div><Label>Phone</Label><Input value={form.phone ?? ""} onChange={(e) => set("phone", e.target.value)} /></div>
          <div><Label>Vehicle</Label><Input placeholder="e.g. Honda Activa · KA-05-XY-1234" value={form.vehicle ?? ""} onChange={(e) => set("vehicle", e.target.value)} /></div>
          <div><Label>Photo URL</Label><Input value={form.photoUrl ?? ""} onChange={(e) => set("photoUrl", e.target.value)} /></div>
          <label className="flex items-center gap-2">
            <Switch checked={!!form.available} onCheckedChange={(v) => set("available", v)} />
            <span className="text-sm">Available for deliveries</span>
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="hero" onClick={submit} disabled={save.isPending}>{save.isPending ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
