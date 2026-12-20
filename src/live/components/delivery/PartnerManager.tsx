import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { EmptyState } from "@live/components/common/EmptyState";
import { ErrorState } from "@live/components/common/ErrorState";
import { LoadingOverlay } from "@live/components/common/LoadingOverlay";
import { DeliveryPartnerCard, type DeliveryPartner } from "@live/components/common/DeliveryPartnerCard";
import { useDeliveryPartners, useSetPartnerAvailability } from "@live/hooks/useDeliveryPartners";
import { PartnerFormDialog } from "./PartnerFormDialog";
import { notify } from "@live/lib/notify";

export default function PartnerManager() {
  const { data, isLoading, isError, refetch, isFetching } = useDeliveryPartners();
  const availability = useSetPartnerAvailability();
  const [editing, setEditing] = useState<DeliveryPartner | null>(null);
  const [open, setOpen] = useState(false);

  if (isError) return <ErrorState title="Failed to load partners" onRetry={() => refetch()} />;

  return (
    <div className="relative space-y-4">
      {isFetching && <LoadingOverlay />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-heading">Delivery Partners</h1>
          <p className="text-sm text-muted-foreground">Manage your delivery team, availability, and assignments.</p>
        </div>
        <Button variant="hero" onClick={() => { setEditing(null); setOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Partner
        </Button>
      </div>

      {isLoading ? (
        <div className="py-16 text-center text-muted-foreground">Loading…</div>
      ) : !data?.length ? (
        <EmptyState title="No delivery partners yet" description="Add your first driver to start assigning delivery orders." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {data.map((p) => (
            <DeliveryPartnerCard
              key={p.id}
              partner={p}
              onEdit={() => { setEditing(p); setOpen(true); }}
              onToggleAvailable={(v) => availability.mutate({ id: p.id, available: v }, { onError: (e) => notify.error("Availability not updated", e) })}
            />
          ))}
        </div>
      )}

      <PartnerFormDialog key={editing?.id ?? "new"} open={open} onOpenChange={setOpen} partner={editing} />
    </div>
  );
}
