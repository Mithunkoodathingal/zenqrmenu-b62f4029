import { Briefcase, Home, MapPin, Pencil, Trash2 } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { cn } from "@live/lib/utils";
import type { SavedAddress } from "@live/lib/customerProfile";

interface Props {
  address: SavedAddress;
  selected?: boolean;
  onSelect?: (a: SavedAddress) => void;
  onEdit?: (a: SavedAddress) => void;
  onDelete?: (id: string) => void;
}

export function AddressCard({ address, selected, onSelect, onEdit, onDelete }: Props) {
  const Icon = address.label.toLowerCase().includes("home") ? Home
    : address.label.toLowerCase().includes("work") ? Briefcase : MapPin;
  return (
    <Card
      onClick={() => onSelect?.(address)}
      className={cn(
        "p-3 transition-all",
        onSelect && "cursor-pointer hover:border-primary/40",
        selected && "border-primary ring-2 ring-primary/20 bg-primary/5"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          "h-9 w-9 rounded-lg flex items-center justify-center shrink-0",
          selected ? "bg-primary text-primary-foreground" : "bg-muted"
        )}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm">{address.label}</div>
          <p className="text-xs text-muted-foreground truncate">{address.address}</p>
          {address.notes && <p className="text-xs text-muted-foreground mt-1 italic">"{address.notes}"</p>}
        </div>
        <div className="flex gap-1">
          {onEdit && (
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); onEdit(address); }}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          )}
          {onDelete && (
            <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600" onClick={(e) => { e.stopPropagation(); onDelete(address.id); }}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
