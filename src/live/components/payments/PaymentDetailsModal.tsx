import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@live/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@live/components/ui/tabs";
import { Button } from "@live/components/ui/button";
import { StatusBadge } from "@live/components/common/StatusBadge";
import { JsonViewer } from "./JsonViewer";
import { AuditTimeline } from "./AuditTimeline";
import { ReconcilePanel } from "./ReconcilePanel";
import { RefundDialog } from "./RefundDialog";
import { ReceiptPreviewModal } from "./ReceiptPreviewModal";
import { RefreshCcw, Receipt as ReceiptIcon } from "lucide-react";

export interface PaymentRow {
  id: string | number;
  transaction_id?: string;
  gateway_order_id?: string;
  gateway_payment_id?: string;
  customer_name?: string;
  order_id?: string | number;
  amount: number;
  currency?: string;
  status: string;
  method?: string;
  created_at?: string;
  verified_at?: string;
  gateway_response?: unknown;
  refunded_amount?: number;
  receipt?: any;
}

interface Props {
  payment: PaymentRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PaymentDetailsModal({ payment, open, onOpenChange }: Props) {
  const [refundOpen, setRefundOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  if (!payment) return null;
  const currency = payment.currency ?? "INR";

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              Payment #{payment.transaction_id ?? payment.id}
              <StatusBadge kind="payment" value={payment.status} />
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="reconcile">Reconcile</TabsTrigger>
              <TabsTrigger value="technical">Technical</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Field label="Amount" value={`${currency} ${payment.amount}`} />
                <Field label="Method" value={payment.method ?? "—"} />
                <Field label="Order" value={`#${payment.order_id ?? "—"}`} />
                <Field label="Customer" value={payment.customer_name ?? "—"} />
                <Field label="Gateway Order" value={payment.gateway_order_id ?? "—"} mono />
                <Field label="Gateway Payment" value={payment.gateway_payment_id ?? "—"} mono />
                <Field label="Created" value={payment.created_at ? new Date(payment.created_at).toLocaleString() : "—"} />
                <Field label="Verified" value={payment.verified_at ? new Date(payment.verified_at).toLocaleString() : "—"} />
                <Field label="Refunded" value={`${currency} ${payment.refunded_amount ?? 0}`} />
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => setReceiptOpen(true)} disabled={!payment.receipt}>
                  <ReceiptIcon className="h-4 w-4 mr-2" /> Receipt
                </Button>
                <Button variant="outline" size="sm" onClick={() => setRefundOpen(true)} disabled={payment.status !== "paid"}>
                  <RefreshCcw className="h-4 w-4 mr-2" /> Refund
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="timeline">
              <AuditTimeline paymentId={payment.id} />
            </TabsContent>

            <TabsContent value="reconcile">
              <ReconcilePanel paymentId={payment.id} />
            </TabsContent>

            <TabsContent value="technical" className="space-y-3">
              <JsonViewer data={payment.gateway_response} title="Gateway Response" defaultOpen />
              <JsonViewer data={payment} title="Raw Payment Record" />
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <RefundDialog
        open={refundOpen}
        onOpenChange={setRefundOpen}
        paymentId={payment.id}
        paymentAmount={payment.amount}
        alreadyRefunded={payment.refunded_amount ?? 0}
        currency={currency}
      />
      <ReceiptPreviewModal
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        receipt={payment.receipt ?? null}
      />
    </>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={mono ? "font-mono text-xs break-all" : ""}>{value}</div>
    </div>
  );
}
