import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Switch } from "@live/components/ui/switch";
import { Bike, MapPin, Phone, Star } from "lucide-react";
import { cn } from "@live/lib/utils";

export type PartnerStatus = "online" | "offline" | "busy";

export interface DeliveryPartner {
  id: number | string;
  name: string;
  phone?: string;
  photoUrl?: string | null;
  vehicle?: string;
  status: PartnerStatus;
  available: boolean;
  currentOrderNumber?: string | null;
  rating?: number;
  deliveriesToday?: number;
  location?: { latitude: number; longitude: number } | null;
}

export function PartnerStatusBadge({ status }: { status: PartnerStatus }) {
  const cls = status === "online"
    ? "bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300"
    : status === "busy"
    ? "bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300"
    : "bg-muted text-muted-foreground";
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium", cls)}>
      <span className={cn(
        "h-1.5 w-1.5 rounded-full",
        status === "online" && "bg-green-500 animate-pulse",
        status === "busy" && "bg-orange-500",
        status === "offline" && "bg-muted-foreground",
      )} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

interface CardProps {
  partner: DeliveryPartner;
  onToggleAvailable?: (v: boolean) => void;
  onAssign?: () => void;
  onEdit?: () => void;
}

export function DeliveryPartnerCard({ partner, onToggleAvailable, onAssign, onEdit }: CardProps) {
  return (
    <Card className="p-4 shadow-card">
      <div className="flex items-start gap-3">
        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center overflow-hidden shrink-0">
          {partner.photoUrl ? (
            <img src={partner.photoUrl} alt={partner.name} className="h-full w-full object-cover" />
          ) : (
            <Bike className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="font-semibold truncate">{partner.name}</div>
            <PartnerStatusBadge status={partner.status} />
          </div>
          {partner.vehicle && (
            <div className="text-xs text-muted-foreground">{partner.vehicle}</div>
          )}
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-muted-foreground">
            {partner.phone && (
              <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" /> {partner.phone}</span>
            )}
            {typeof partner.rating === "number" && (
              <span className="inline-flex items-center gap-1"><Star className="h-3 w-3" /> {partner.rating.toFixed(1)}</span>
            )}
            {typeof partner.deliveriesToday === "number" && (
              <span>{partner.deliveriesToday} deliveries today</span>
            )}
            {partner.location && (
              <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {partner.location.latitude.toFixed(3)}, {partner.location.longitude.toFixed(3)}</span>
            )}
          </div>
          {partner.currentOrderNumber && (
            <div className="mt-2 text-xs bg-muted/70 rounded px-2 py-1 inline-block">
              On order <span className="font-medium">#{partner.currentOrderNumber}</span>
            </div>
          )}
        </div>
      </div>

      {(onToggleAvailable || onAssign || onEdit) && (
        <div className="mt-3 pt-3 border-t flex flex-wrap items-center justify-between gap-2">
          {onToggleAvailable && (
            <label className="flex items-center gap-2 text-xs">
              <Switch checked={partner.available} onCheckedChange={onToggleAvailable} />
              Available
            </label>
          )}
          <div className="flex gap-2 ml-auto">
            {onEdit && <Button size="sm" variant="outline" onClick={onEdit}>Edit</Button>}
            {onAssign && <Button size="sm" variant="hero" onClick={onAssign}>Assign</Button>}
          </div>
        </div>
      )}
    </Card>
  );
}
