// Menu item card — supports veg/non-veg dot, bestseller, out-of-stock,
// quantity stepper, notes, addons/variants (placeholder).
import { PriceTag } from "@live/components/menu/PriceTag";
import { useState } from "react";
import { Minus, Plus, StickyNote, Star } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Badge } from "@live/components/ui/badge";
import { Input } from "@live/components/ui/input";
import { cn } from "@live/lib/utils";

export interface MenuItem {
  id: string | number;
  name: string;
  description?: string;
  price: number;
  /** Optional "was" price; `price` is what's charged. */
  originalPrice?: number | null;
  image?: string;
  isVeg?: boolean;
  bestseller?: boolean;
  recommended?: boolean;
  outOfStock?: boolean;
  currencySymbol?: string;
}

interface Props {
  item: MenuItem;
  quantity: number;
  onAdd: () => void;
  onInc: () => void;
  onDec: () => void;
  onNotes?: (n: string) => void;
  notes?: string;
}

export function ItemCard({ item, quantity, onAdd, onInc, onDec, onNotes, notes }: Props) {
  const [showNotes, setShowNotes] = useState(false);
  const sym = item.currencySymbol ?? "₹";
  const disabled = item.outOfStock;
  return (
    <Card className={cn("p-3 flex gap-3", disabled && "opacity-60")}>
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-2">
          {item.isVeg != null && (
            <span
              className={cn("h-3.5 w-3.5 border-2 rounded-sm flex items-center justify-center",
                item.isVeg ? "border-green-600" : "border-red-600")}
              aria-label={item.isVeg ? "Vegetarian" : "Non-vegetarian"}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", item.isVeg ? "bg-green-600" : "bg-red-600")} />
            </span>
          )}
          {item.bestseller && (
            <Badge className="bg-amber-500 text-white border-0 text-[10px] gap-0.5">
              <Star className="h-2.5 w-2.5 fill-white" /> Bestseller
            </Badge>
          )}
          {item.recommended && !item.bestseller && (
            <Badge variant="outline" className="text-[10px]">Recommended</Badge>
          )}
          {disabled && <Badge variant="destructive" className="text-[10px]">Out of Stock</Badge>}
        </div>
        <h3 className="font-medium leading-tight line-clamp-1">{item.name}</h3>
        <PriceTag price={item.price} originalPrice={item.originalPrice} symbol={sym} />
        {item.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>
        )}
        {quantity > 0 && onNotes && (
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            className="text-xs text-primary inline-flex items-center gap-1 hover:underline"
          >
            <StickyNote className="h-3 w-3" /> {notes ? "Edit note" : "Add note"}
          </button>
        )}
        {showNotes && onNotes && (
          <Input
            value={notes ?? ""}
            onChange={(e) => onNotes(e.target.value)}
            placeholder="Extra spicy, no onion…"
            className="h-8 text-xs mt-1"
          />
        )}
      </div>
      <div className="relative w-24 shrink-0">
        {item.image ? (
          <img src={item.image} alt={item.name} className="h-24 w-24 object-cover rounded-md" loading="lazy" />
        ) : (
          <div className="h-24 w-24 rounded-md bg-muted" />
        )}
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-[92%]">
          {quantity === 0 ? (
            <Button size="sm" disabled={disabled} onClick={onAdd} className="w-full h-8 text-xs shadow">
              ADD
            </Button>
          ) : (
            <div className="flex items-center justify-between bg-primary text-primary-foreground rounded-md h-8 shadow">
              <button className="px-2" onClick={onDec} aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
              <span className="text-sm font-semibold">{quantity}</span>
              <button className="px-2" onClick={onInc} aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
