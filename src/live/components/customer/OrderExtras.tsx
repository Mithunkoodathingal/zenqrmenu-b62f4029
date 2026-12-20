import { Utensils, Heart } from "lucide-react";
import { Switch } from "@live/components/ui/switch";
import { Label } from "@live/components/ui/label";
import { Input } from "@live/components/ui/input";
import { Button } from "@live/components/ui/button";
import { tipRecipient } from "@live/lib/fulfillment";
export function OrderExtras({ mode, utensils, onUtensils, tip, onTip, subtotal }: { mode: "pickup" | "delivery"; utensils: boolean; onUtensils: (v: boolean) => void; tip: number; onTip: (v: number) => void; subtotal: number }) {
  return <div className="space-y-5 border-t pt-4">
    <div className="flex items-center justify-between gap-3"><Label htmlFor="utensils" className="flex items-center gap-2"><Utensils className="h-4 w-4 text-primary" /> Include utensils and condiments</Label><Switch id="utensils" checked={utensils} onCheckedChange={onUtensils} /></div>
    <div className="space-y-2"><Label className="flex items-center gap-2"><Heart className="h-4 w-4 text-primary" />{tipRecipient(mode) === "driver" ? "Tip your delivery driver" : "Tip the restaurant staff"}</Label><div className="grid grid-cols-4 gap-2">{[0, 5, 10, 15].map((n) => { const amount = Math.round(subtotal * n) / 100; return <Button key={n} variant={tip === amount ? "default" : "outline"} onClick={() => onTip(amount)}>{n === 0 ? "No tip" : `${n}%`}</Button>; })}</div><Input type="number" min="0" step="1" aria-label="Custom tip in rupees" value={tip} onChange={(e) => onTip(Math.max(0, Number(e.target.value) || 0))} /></div>
  </div>;
}