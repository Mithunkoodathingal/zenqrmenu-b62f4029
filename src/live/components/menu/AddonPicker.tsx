import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@live/components/ui/dialog";
import { Checkbox } from "@live/components/ui/checkbox";
import { Button } from "@live/components/ui/button";

export interface MenuAddon { id: number; name: string; price: number }

interface Props {
  open: boolean;
  item: { id: number; name: string; price: number; addons?: MenuAddon[] } | null;
  onClose: () => void;
  onConfirm: (addons: MenuAddon[]) => void;
}

/** Lets a customer pick optional add-ons (from the restaurant's menu) before adding to cart. */
export function AddonPicker({ open, item, onClose, onConfirm }: Props) {
  const [picked, setPicked] = useState<number[]>([]);
  useEffect(() => { if (open) setPicked([]); }, [open, item?.id]);
  if (!item) return null;
  const addons = item.addons ?? [];
  const chosen = addons.filter((a) => picked.includes(a.id));
  const total = item.price + chosen.reduce((s, a) => s + a.price, 0);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{item.name}</DialogTitle>
          <DialogDescription>Choose any extras (optional).</DialogDescription>
        </DialogHeader>
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {addons.map((a) => (
            <label key={a.id} className="flex items-center justify-between gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50">
              <span className="flex items-center gap-3">
                <Checkbox
                  checked={picked.includes(a.id)}
                  onCheckedChange={(c) => setPicked((p) => (c ? [...p, a.id] : p.filter((x) => x !== a.id)))}
                />
                <span className="text-sm font-medium">{a.name}</span>
              </span>
              <span className="text-sm text-muted-foreground">+₹{a.price}</span>
            </label>
          ))}
        </div>
        <DialogFooter>
          <Button className="w-full" onClick={() => onConfirm(chosen)}>Add to order · ₹{total}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
