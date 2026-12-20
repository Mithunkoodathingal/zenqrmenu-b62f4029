import { Bike, ShoppingBag, Users } from "lucide-react";
import { Button } from "@live/components/ui/button";
export type ServiceMode = "pickup" | "delivery" | "catering";
export function ServiceSelector({ value, onChange, catering = false }: { value: ServiceMode; onChange: (mode: ServiceMode) => void; catering?: boolean }) {
  const options = [{ mode: "pickup" as const, label: "Pick-up", icon: ShoppingBag }, { mode: "delivery" as const, label: "Delivery", icon: Bike }, ...(catering ? [{ mode: "catering" as const, label: "Catering", icon: Users }] : [])];
  return <div className="flex gap-1 bg-muted p-1 rounded-md" aria-label="Order type">{options.map(({ mode, label, icon: Icon }) => <Button key={mode} type="button" variant={value === mode ? "default" : "ghost"} className="flex-1 gap-2" aria-pressed={value === mode} onClick={() => onChange(mode)}><Icon className="h-4 w-4" />{label}</Button>)}</div>;
}