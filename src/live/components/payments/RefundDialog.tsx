import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@live/components/ui/dialog";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Textarea } from "@live/components/ui/textarea";
import { Button } from "@live/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@live/components/ui/radio-group";
import { useCreateRefund } from "@live/hooks/usePayments";
import { notify } from "@live/lib/notify";
import { Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paymentId: string | number;
  paymentAmount: number;
  alreadyRefunded?: number;
  currency?: string;
  onSuccess?: () => void;
}

export function RefundDialog({
  open, onOpenChange, paymentId, paymentAmount,
  alreadyRefunded = 0, currency = "INR", onSuccess,
}: Props) {
  const remaining = Math.max(0, paymentAmount - alreadyRefunded);
  const [mode, setMode] = useState<"full" | "partial">("full");
  const [amount, setAmount] = useState<string>(String(remaining));
  const [reason, setReason] = useState("");
  const create = useCreateRefund();

  const submit = () => {
    const amt = mode === "full" ? remaining : Number(amount);
    if (!amt || amt <= 0 || amt > remaining) {
      notify.error("Invalid refund amount", `Must be between 0 and ${remaining}`);
      return;
    }
    if (!reason.trim()) {
      notify.error("Reason required");
      return;
    }
    create.mutate({ payment_id: paymentId, amount: amt, reason }, {
      onSuccess: () => {
        notify.success("Refund initiated");
        onOpenChange(false);
        onSuccess?.();
      },
      onError: (e: Error) => notify.error("Refund failed", e),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Issue Refund</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-lg border p-3 text-sm bg-muted/30">
            <div className="flex justify-between"><span className="text-muted-foreground">Payment total</span><span>{currency} {paymentAmount}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Already refunded</span><span>{currency} {alreadyRefunded}</span></div>
            <div className="flex justify-between font-medium"><span>Remaining refundable</span><span>{currency} {remaining}</span></div>
          </div>

          <RadioGroup value={mode} onValueChange={(v) => { setMode(v as any); if (v === "full") setAmount(String(remaining)); }}>
            <div className="flex items-center gap-2"><RadioGroupItem value="full" id="full" /><Label htmlFor="full">Full refund</Label></div>
            <div className="flex items-center gap-2"><RadioGroupItem value="partial" id="partial" /><Label htmlFor="partial">Partial refund</Label></div>
          </RadioGroup>

          {mode === "partial" && (
            <div className="space-y-1">
              <Label>Amount ({currency})</Label>
              <Input type="number" min={0} max={remaining} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
          )}

          <div className="space-y-1">
            <Label>Reason</Label>
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why is this being refunded?" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={create.isPending}>Cancel</Button>
          <Button onClick={submit} disabled={create.isPending || remaining <= 0}>
            {create.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Issue Refund
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
