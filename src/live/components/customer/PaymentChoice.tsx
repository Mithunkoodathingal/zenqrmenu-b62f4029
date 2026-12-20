import { CreditCard, Banknote } from "lucide-react";
import { cn } from "@live/lib/utils";

export type PayMethod = "online" | "cash";

/** Pay online (Razorpay: UPI, cards, netbanking) or pay at pickup / on delivery. */
export function PaymentChoice({ mode, value, onChange }: { mode: "pickup" | "delivery"; value: PayMethod; onChange: (v: PayMethod) => void }) {
  const opts: { v: PayMethod; label: string; hint: string; Icon: typeof CreditCard }[] = [
    { v: "online", label: "Pay online now", hint: "UPI, cards or netbanking", Icon: CreditCard },
    { v: "cash", label: mode === "pickup" ? "Pay at pickup" : "Cash on delivery", hint: "Pay when you get your food", Icon: Banknote },
  ];
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium mb-1">Payment</legend>
      <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
        {opts.map(({ v, label, hint, Icon }) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
            className={cn("flex items-start gap-3 rounded-lg border p-3 text-left transition-colors",
              value === v ? "border-primary bg-primary/10" : "border-border hover:bg-muted")}>
            <Icon className="h-5 w-5 text-primary mt-0.5" />
            <span><span className="block text-sm font-medium">{label}</span><span className="block text-xs text-muted-foreground">{hint}</span></span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
