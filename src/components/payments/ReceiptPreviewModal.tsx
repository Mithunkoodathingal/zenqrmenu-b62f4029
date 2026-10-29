import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Printer, Mail, MessageCircle, Loader2 } from "lucide-react";
import { receiptsApi } from "@/lib/api/receipts";
import { notify } from "@/lib/notify";

interface Receipt {
  id: string | number;
  invoice_number?: string;
  invoice_date?: string;
  order_id?: string | number;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  total?: number;
  currency?: string;
  download_count?: number;
  printed?: boolean;
  email_status?: string;
  whatsapp_status?: string;
  generated_at?: string;
}

interface Props {
  receipt: Receipt | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReceiptPreviewModal({ receipt, open, onOpenChange }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  if (!receipt) return null;

  const run = async (kind: string, fn: () => Promise<unknown>, msg: string) => {
    try {
      setBusy(kind);
      await fn();
      notify.success(msg);
    } catch (e) {
      notify.error(`${kind} failed`, e as Error);
    } finally {
      setBusy(null);
    }
  };

  const orderId = receipt.order_id;
  const needOrder = () => { if (orderId == null) throw new Error("This receipt has no linked order."); return orderId; };

  const download = () =>
    run("Download", async () => {
      const blob = (await receiptsApi.downloadPdf(needOrder())) as unknown as Blob;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `receipt-${receipt.invoice_number ?? receipt.id}.pdf`; a.click();
      URL.revokeObjectURL(url);
    }, "Download started");

  const print = () =>
    run("Print", async () => {
      window.print();
    }, "Sent to printer");

  const email = () =>
    run("Email", () => receiptsApi.email(needOrder()), "Receipt emailed");

  const whatsapp = () =>
    run("WhatsApp", () => receiptsApi.whatsapp(needOrder()), "Sent on WhatsApp");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Receipt {receipt.invoice_number ?? `#${receipt.id}`}</DialogTitle>
        </DialogHeader>
        <div className="border rounded-lg p-6 space-y-4 bg-muted/30 max-h-[60vh] overflow-auto">
          <div className="flex justify-between text-sm">
            <div>
              <div className="font-semibold">Invoice</div>
              <div>{receipt.invoice_number ?? `#${receipt.id}`}</div>
            </div>
            <div className="text-right">
              <div className="text-muted-foreground">Date</div>
              <div>{receipt.invoice_date ? new Date(receipt.invoice_date).toLocaleDateString() : "—"}</div>
            </div>
          </div>
          <div className="border-t pt-3 text-sm space-y-1">
            <div><span className="text-muted-foreground">Customer: </span>{receipt.customer_name ?? "—"}</div>
            <div><span className="text-muted-foreground">Order: </span>#{receipt.order_id ?? "—"}</div>
            <div><span className="text-muted-foreground">Total: </span>{receipt.currency ?? "INR"} {receipt.total ?? 0}</div>
          </div>
          <div className="border-t pt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <div>Downloaded: {receipt.download_count ?? 0}×</div>
            <div>Printed: {receipt.printed ? "Yes" : "No"}</div>
            <div>Email: {receipt.email_status ?? "not sent"}</div>
            <div>WhatsApp: {receipt.whatsapp_status ?? "not sent"}</div>
          </div>
        </div>
        <DialogFooter className="flex-wrap gap-2 sm:justify-start">
          <Button variant="outline" onClick={download} disabled={!!busy}>
            {busy === "Download" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />} PDF
          </Button>
          <Button variant="outline" onClick={print} disabled={!!busy}>
            {busy === "Print" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Printer className="h-4 w-4 mr-2" />} Print
          </Button>
          <Button variant="outline" onClick={email} disabled={!!busy}>
            {busy === "Email" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Mail className="h-4 w-4 mr-2" />} Email
          </Button>
          <Button variant="outline" onClick={whatsapp} disabled={!!busy}>
            {busy === "WhatsApp" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <MessageCircle className="h-4 w-4 mr-2" />} WhatsApp
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
