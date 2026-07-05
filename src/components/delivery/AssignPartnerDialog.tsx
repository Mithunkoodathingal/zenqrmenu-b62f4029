import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DeliveryPartnerCard } from "@/components/common/DeliveryPartnerCard";
import { useDeliveryPartners } from "@/hooks/useDeliveryPartners";
import { trackingApi } from "@/lib/api/tracking";
import { notify } from "@/lib/notify";

interface Props {
  orderId: string | number;
  currentPartnerId?: string | number | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onDone?: () => void;
}

/** Assign / reassign / unassign a delivery partner to an order. */
export function AssignPartnerDialog({ orderId, currentPartnerId, open, onOpenChange, onDone }: Props) {
  const { data: partners, isLoading } = useDeliveryPartners();
  const [busy, setBusy] = useState(false);

  const apply = async (partnerId: string | number) => {
    setBusy(true);
    try {
      if (currentPartnerId) await trackingApi.reassign(orderId, partnerId);
      else await trackingApi.assign(orderId, partnerId);
      notify.success("Partner assigned");
      onDone?.();
      onOpenChange(false);
    } catch (e) { notify.error("Assignment failed", e as Error); }
    finally { setBusy(false); }
  };

  const unassign = async () => {
    setBusy(true);
    try {
      await trackingApi.unassign(orderId);
      notify.success("Assignment removed");
      onDone?.();
      onOpenChange(false);
    } catch (e) { notify.error("Failed", e as Error); }
    finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{currentPartnerId ? "Reassign delivery partner" : "Assign delivery partner"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {isLoading && <p className="text-sm text-muted-foreground">Loading partners…</p>}
          {(partners || []).filter((p) => p.available).map((p) => (
            <div key={p.id} className="flex items-center gap-3">
              <div className="flex-1"><DeliveryPartnerCard partner={p} /></div>
              <Button disabled={busy} variant="hero" onClick={() => apply(p.id)}>
                {p.id === currentPartnerId ? "Current" : "Assign"}
              </Button>
            </div>
          ))}
          {partners && partners.filter((p) => p.available).length === 0 && (
            <p className="text-sm text-muted-foreground">No available partners right now.</p>
          )}
        </div>
        <DialogFooter>
          {currentPartnerId && (
            <Button variant="destructive" disabled={busy} onClick={unassign}>Remove assignment</Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
