import { Minus, Plus, StickyNote, Tag, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";

interface Props {
  currencySymbol?: string;
  showCoupon?: boolean;
  onApplyCoupon?: (code: string) => void;
}

export function CartSummary({ currencySymbol = "₹", showCoupon = true, onApplyCoupon }: Props) {
  const cart = useCart();
  const sym = currencySymbol;
  if (cart.items.length === 0) {
    return (
      <Card className="p-6 text-center text-sm text-muted-foreground">Your cart is empty.</Card>
    );
  }
  return (
    <Card className="p-4 space-y-3">
      <div className="space-y-3">
        {cart.items.map((i) => (
          <div key={`${i.id}-${i.variantId ?? ""}`} className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                {i.isVeg != null && (
                  <span className={`h-3 w-3 border-2 rounded-sm ${i.isVeg ? "border-green-600" : "border-red-600"}`} />
                )}
                <div className="font-medium text-sm line-clamp-1">{i.name}</div>
              </div>
              {i.variantLabel && <div className="text-xs text-muted-foreground">{i.variantLabel}</div>}
              {i.notes && <div className="text-xs text-muted-foreground italic flex items-center gap-1"><StickyNote className="h-3 w-3" />{i.notes}</div>}
              <div className="text-xs text-muted-foreground mt-1">{sym}{i.price} each</div>
            </div>
            <div className="flex items-center gap-1 bg-muted rounded-md h-8">
              <button className="px-2" onClick={() => cart.updateQty(i.id, i.variantId, i.quantity - 1)}><Minus className="h-3 w-3" /></button>
              <span className="text-sm font-medium w-5 text-center">{i.quantity}</span>
              <button className="px-2" onClick={() => cart.updateQty(i.id, i.variantId, i.quantity + 1)}><Plus className="h-3 w-3" /></button>
            </div>
            <div className="text-sm font-semibold w-16 text-right">
              {sym}{i.price * i.quantity}
            </div>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-red-500" onClick={() => cart.removeItem(i.id, i.variantId)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </div>

      {showCoupon && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input placeholder="Coupon code" className="pl-7 h-9 text-sm"
              defaultValue={cart.charges.couponCode ?? ""}
              onBlur={(e) => onApplyCoupon?.(e.target.value)}
            />
          </div>
          <Button variant="outline" size="sm" onClick={() => {
            const el = document.querySelector<HTMLInputElement>('input[placeholder="Coupon code"]');
            onApplyCoupon?.(el?.value ?? "");
          }}>Apply</Button>
        </div>
      )}

      <Separator />
      <div className="text-sm space-y-1">
        <Row label="Subtotal" value={`${sym}${cart.totals.subtotal}`} />
        {cart.totals.discount > 0 && <Row label="Discount" value={`- ${sym}${cart.totals.discount}`} className="text-green-600" />}
        {cart.totals.tax > 0 && <Row label={`Tax`} value={`${sym}${cart.totals.tax}`} />}
        {cart.totals.packing > 0 && <Row label="Packing" value={`${sym}${cart.totals.packing}`} />}
        {cart.totals.delivery > 0 && <Row label="Delivery" value={`${sym}${cart.totals.delivery}`} />}
        {cart.totals.tip > 0 && <Row label="Tip" value={`${sym}${cart.totals.tip}`} />}
        <Separator className="my-2" />
        <Row label={<span className="font-semibold">Total</span>} value={<span className="font-semibold text-base">{sym}{cart.totals.grandTotal}</span>} />
      </div>
    </Card>
  );
}

function Row({ label, value, className = "" }: { label: React.ReactNode; value: React.ReactNode; className?: string }) {
  return (
    <div className={`flex items-center justify-between ${className}`}>
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
