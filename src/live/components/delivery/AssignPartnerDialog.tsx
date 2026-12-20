import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@live/components/ui/dialog";
import { Button } from "@live/components/ui/button";
import { DeliveryPartnerCard } from "@live/components/common/DeliveryPartnerCard";
import { useDeliveryPartners } from "@live/hooks/useDeliveryPartners";
import { trackingApi } from "@live/lib/api/tracking";
import { notify } from "@live/lib/notify";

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
      notify.success(currentPartnerId ? "Delivery partner changed" : "Delivery partner assigned");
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
          {(partners || []).map((p) => {
            const isCurrent = currentPartnerId != null && String(p.id) === String(currentPartnerId);
            const free = p.available || isCurrent;
            return (
              <div key={p.id} className={`flex items-center gap-3 ${free ? "" : "opacity-60"}`}>
                <div className="flex-1"><DeliveryPartnerCard partner={p} /></div>
                {isCurrent ? <span className="text-sm font-medium text-primary px-3">Assigned</span>
                  : <Button disabled={busy || !free} variant={free ? "hero" : "outline"} onClick={() => apply(p.id)}>{free ? (currentPartnerId ? "Switch to" : "Assign") : "Busy / offline"}</Button>}
              </div>
            );
          })}
          {partners && partners.length === 0 && (
            <p className="text-sm text-muted-foreground">No delivery partners yet. Add them under Delivery Partners.</p>
          )}
          {partners && partners.length > 0 && !partners.some((p) => p.available) && !currentPartnerId && (
            <p className="text-sm text-muted-foreground">Everyone is busy or offline right now.</p>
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
