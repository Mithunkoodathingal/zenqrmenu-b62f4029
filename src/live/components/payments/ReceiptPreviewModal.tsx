import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@live/components/ui/dialog";
import { Button } from "@live/components/ui/button";
import { Download, Printer, Mail, MessageCircle, Loader2 } from "lucide-react";
import { receiptsApi } from "@live/lib/api/receipts";
import { resolveImageUrl } from "@live/lib/restaurantApi";
import { notify } from "@live/lib/notify";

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

/** Full invoice from GET /payments/receipt/<order>/: the restaurant's own brand and the branch that served the order. */
interface Invoice extends Receipt {
  order_number?: string;
  order_type?: string;
  table_number?: string | null;
  customer_address?: string | null;
  restaurant?: { name?: string; logo?: string | null; phone?: string; email?: string; gstin?: string; fssai_license?: string };
  branch?: { name?: string; address?: string; phone?: string };
  items?: { name: string; quantity: number; unit_price: number; addons?: string[]; line_total: number }[];
  subtotal?: number; discount?: number; coupon_code?: string | null; tax?: number; tax_enabled?: boolean;
  delivery_fee?: number; tip?: number;
  payment_method?: string; payment_status?: string; payment_reference?: string | null;
}

interface Props {
  receipt: Receipt | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const money = (n?: number) => `₹${Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const ORDER_TYPE: Record<string, string> = { dinein: "Dine-in", dine_in: "Dine-in", pickup: "Pickup", delivery: "Delivery" };

export function ReceiptPreviewModal({ receipt, open, onOpenChange }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const orderId = receipt?.order_id;
  const detail = useQuery({
    queryKey: ["receipt-invoice", orderId],
    enabled: open && orderId != null,
    retry: false,
    queryFn: () => receiptsApi.get(orderId!) as Promise<Invoice>,
  });
  if (!receipt) return null;
  const inv: Invoice = { ...receipt, ...(detail.data ?? {}) };
  const logo = resolveImageUrl(inv.restaurant?.logo ?? undefined);
  const brand = inv.restaurant?.name || "Restaurant";

  const run = async (kind: string, fn: () => Promise<unknown>, msg: string) => {
    try {
      setBusy(kind);
      await fn();
      notify.success(msg);
      detail.refetch();
    } catch (e) {
      notify.error(`${kind} failed`, e as Error);
    } finally {
      setBusy(null);
    }
  };

  const needOrder = () => { if (orderId == null) throw new Error("This receipt has no linked order."); return orderId; };

  /** Prints only the invoice: the rest of the page is hidden by the print rules below. */
  const print = () => run("Print", async () => { window.print(); }, "Sent to printer");
  const download = async () => {
    setBusy("Download");
    try {
      const blob = (await receiptsApi.downloadPdf(needOrder())) as unknown as Blob;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `invoice-${inv.invoice_number ?? inv.id}.pdf`; a.click();
      URL.revokeObjectURL(url);
      notify.success("Download started");
    } catch {
      // No PDF from the server (as in the demo): the print window saves this same invoice as a PDF.
      notify.info("Choose “Save as PDF” in the print window");
      window.print();
    } finally {
      setBusy(null);
    }
  };
  const email = () => run("Email", () => receiptsApi.email(needOrder()), `Receipt emailed${inv.customer_email ? ` to ${inv.customer_email}` : ""}`);
  const whatsapp = () => run("WhatsApp", () => receiptsApi.whatsapp(needOrder()), `Receipt sent on WhatsApp${inv.customer_phone ? ` to ${inv.customer_phone}` : ""}`);

  const paid = inv.payment_status === "paid";
  const paymentLine = inv.payment_method === "online" ? `${paid ? "Paid" : "Pending"} online via Razorpay` : inv.order_type === "delivery" ? `Cash on delivery${paid ? " · paid" : ""}` : `Cash${paid ? " · paid" : ""}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <style>{`@media print { body * { visibility: hidden !important; } #invoice-print, #invoice-print * { visibility: visible !important; } #invoice-print { position: fixed; inset: 0; max-height: none !important; overflow: visible !important; border: 0 !important; background: #fff !important; color: #000 !important; padding: 24px !important; } }`}</style>
        <DialogHeader>
          <DialogTitle>Invoice {inv.invoice_number ?? `#${inv.id}`}</DialogTitle>
          <DialogDescription>{brand}{inv.branch?.name ? ` · ${inv.branch.name}` : ""}</DialogDescription>
        </DialogHeader>
        <div id="invoice-print" className="border rounded-lg p-5 sm:p-6 space-y-4 bg-card max-h-[60vh] overflow-auto text-sm">
          {detail.isLoading && <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>}
          <header className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              {logo ? (
                <img src={logo} alt={`${brand} logo`} className="h-14 w-14 rounded-md object-cover border shrink-0" />
              ) : (
                <div aria-hidden className="h-14 w-14 rounded-md bg-primary/10 text-primary flex items-center justify-center text-xl font-bold shrink-0">
                  {brand.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-lg font-bold font-heading leading-tight">{brand}</p>
                {inv.branch?.name && <p className="font-medium">{inv.branch.name}</p>}
                {inv.branch?.address && <p className="text-xs text-muted-foreground">{inv.branch.address}</p>}
                <p className="text-xs text-muted-foreground">
                  {[inv.branch?.phone || inv.restaurant?.phone, inv.restaurant?.email].filter(Boolean).join(" · ")}
                </p>
                {(inv.restaurant?.gstin || inv.restaurant?.fssai_license) && (
                  <p className="text-xs text-muted-foreground">
                    {[inv.restaurant?.gstin && `GSTIN ${inv.restaurant.gstin}`, inv.restaurant?.fssai_license && `FSSAI ${inv.restaurant.fssai_license}`].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Tax invoice</p>
              <p className="font-mono font-semibold">{inv.invoice_number ?? `#${inv.id}`}</p>
              <p className="text-xs text-muted-foreground">{inv.invoice_date ? new Date(inv.invoice_date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—"}</p>
            </div>
          </header>

          <section className="grid grid-cols-2 gap-3 border-y py-3">
            <div>
              <p className="text-xs text-muted-foreground">Billed to</p>
              <p className="font-medium">{inv.customer_name || "Walk-in customer"}</p>
              {inv.customer_phone && <p className="text-xs text-muted-foreground">{inv.customer_phone}</p>}
              {inv.customer_address && <p className="text-xs text-muted-foreground">{inv.customer_address}</p>}
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Order</p>
              <p className="font-medium">{inv.order_number ?? `#${inv.order_id ?? "—"}`}</p>
              <p className="text-xs text-muted-foreground">
                {ORDER_TYPE[inv.order_type ?? ""] ?? "Order"}{inv.table_number ? ` · Table ${inv.table_number}` : ""}
              </p>
            </div>
          </section>

          {inv.items?.length ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b">
                  <th className="py-1.5 font-medium">Item</th>
                  <th className="py-1.5 font-medium text-right w-12">Qty</th>
                  <th className="py-1.5 font-medium text-right w-20">Rate</th>
                  <th className="py-1.5 font-medium text-right w-24">Amount</th>
                </tr>
              </thead>
              <tbody>
                {inv.items.map((it, i) => (
                  <tr key={i} className="border-b last:border-0 align-top">
                    <td className="py-1.5">{it.name}{it.addons?.length ? <span className="block text-xs text-muted-foreground">+ {it.addons.join(", ")}</span> : null}</td>
                    <td className="py-1.5 text-right">{it.quantity}</td>
                    <td className="py-1.5 text-right">{money(it.unit_price)}</td>
                    <td className="py-1.5 text-right">{money(it.line_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}

          <dl className="ml-auto w-full max-w-xs space-y-1">
            {inv.subtotal != null && <Row label="Subtotal" value={money(inv.subtotal)} />}
            {!!inv.discount && <Row label={`Discount${inv.coupon_code ? ` (${inv.coupon_code})` : ""}`} value={`− ${money(inv.discount)}`} />}
            {inv.tax_enabled && <Row label="GST" value={money(inv.tax)} />}
            {!!inv.delivery_fee && <Row label="Delivery fee" value={money(inv.delivery_fee)} />}
            {!!inv.tip && <Row label="Tip" value={money(inv.tip)} />}
            <div className="flex justify-between border-t pt-2 text-base font-bold"><dt>Grand total</dt><dd>{money(inv.total)}</dd></div>
          </dl>

          <footer className="border-t pt-3 text-xs text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">{paymentLine}{inv.payment_reference ? ` · Ref ${inv.payment_reference}` : ""}</p>
            <p>Thank you for ordering from {brand}{inv.branch?.name ? `, ${inv.branch.name}` : ""}.</p>
            <p className="print:hidden">Receipt email: {inv.email_status ?? "not sent"} · WhatsApp: {inv.whatsapp_status ?? "not sent"}</p>
          </footer>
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

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between"><dt className="text-muted-foreground">{label}</dt><dd>{value}</dd></div>;
}
