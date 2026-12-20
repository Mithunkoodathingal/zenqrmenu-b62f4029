import { PorterTracking } from "@live/components/logistics/PorterTracking";
import { useParams, Link } from "@live/router-compat";
import { Phone, Receipt, ArrowLeft, Clock, MapPin } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { Card } from "@live/components/ui/card";
import SEO from "@live/components/SEO";
import { LiveTrackingMap } from "@live/components/delivery/LiveTrackingMap";
import { useOrderTracking } from "@live/hooks/useOrderTracking";
import { kindOf, stageIndex, stagesFor, toStage } from "@live/lib/orderStatus";
import { ErrorState } from "@live/components/common/ErrorState";
import { useState } from "react";
import { Loader2, CreditCard } from "lucide-react";
import { payOrderOnline } from "@live/lib/orderPayment";
import { notify } from "@live/lib/notify";
import { useQuery } from "@tanstack/react-query";
import { plannedApi, isNotAvailable } from "@live/lib/api/planned";
import { ServerPending } from "@live/components/common/ServerPending";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@live/components/ui/dialog";


export default function CustomerTrackingPage() {
  const { orderId } = useParams();
  const { data, isError, refetch } = useOrderTracking(orderId ?? null);
  const [paying, setPaying] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const receipt = useQuery({ queryKey: ["customer-receipt", orderId], enabled: receiptOpen && !!orderId, retry: false, queryFn: () => plannedApi.customerReceipt(orderId ?? "") });

  if (isError) return <ErrorState title="Couldn't load your order" onRetry={() => refetch()} />;

  const kind = kindOf(data?.order_type);
  const STAGES = stagesFor(kind);
  const stage = toStage(data?.raw_status ?? data?.status, data?.kitchen_status);
  const currentIdx = data ? Math.max(0, stageIndex(stage, kind)) : 0;
  const needsPayment = data?.payment_method === "online" && data?.payment_status !== "paid" && stage !== "cancelled";
  const pay = async () => {
    if (!data) return;
    setPaying(true);
    try {
      const r = await payOrderOnline({ id: data.order_id, restaurant_name: data.restaurant?.name }, { name: data.customer?.name });
      if (r !== "cancelled") { notify.success(r === "demo-paid" ? "Demo payment done — no money was charged" : "Payment received"); refetch(); }
    } catch (e) { notify.error(e instanceof Error ? e.message : "Payment didn't go through. Please try again."); }
    finally { setPaying(false); }
  };

  return (
    <div className="min-h-dvh bg-background">
      <SEO title="Track Your Order" description="Live status of your food order." noindex />
      <div className="max-w-3xl mx-auto p-4 space-y-4">
        <Link to="/account" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> My account
        </Link>

        <Card className="p-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className="text-xs text-muted-foreground">Order</div>
              <div className="text-xl font-bold">#{data?.order_number ?? orderId}</div>
              {data?.restaurant?.name && <div className="text-sm text-muted-foreground">from {data.restaurant.name}</div>}
            </div>
            <div className="text-right">
              {data?.eta_minutes != null && (
                <div className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  <Clock className="h-4 w-4" /> ETA {data.eta_minutes} min
                </div>
              )}
              {data?.remaining_distance_km != null && (
                <div className="text-xs text-muted-foreground">{data.remaining_distance_km.toFixed(1)} km away</div>
              )}
            </div>
          </div>

          {data?.payment_method === "online" && (
            <p className="mb-2 text-sm">{data.payment_status === "paid" ? "Paid online" : "Online payment pending"}</p>
          )}
          {needsPayment && (
            <Button className="mb-3" onClick={pay} disabled={paying}>
              {paying ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <CreditCard className="h-4 w-4 mr-1" />} Pay now
            </Button>
          )}
          {stage === "cancelled" && <p className="mb-2 text-sm font-semibold text-destructive">This order was cancelled.</p>}
          {kind === "delivery" && orderId && <PorterTracking orderId={Number(orderId)} />}
          {kind !== "dinein" && data?.handover_code && !data.handover_confirmed && stage !== "cancelled" && (
            <div className="bg-accent p-3 rounded-md mb-4" aria-live="polite">
              <p className="text-xs text-muted-foreground">{data.handover_code_source === "porter" ? "Delivery code from Porter · share it only when you receive your food" : "Show this code only when you receive your food"}</p>
              <p className="text-2xl font-bold text-primary tracking-widest">{data.handover_code}</p>
              <p className="text-xs text-muted-foreground">
                {data.handover_code_source === "porter"
                  ? "The Porter delivery partner will ask for this code at your door to complete the delivery."
                  : kind === "delivery" ? "The restaurant's rider enters it to confirm delivery." : "The restaurant verifies it to confirm collection."}
              </p>
            </div>
          )}
          <ol className="space-y-2">
            {STAGES.map((s, i) => (
              <li key={s.key} className="flex items-center gap-3">
                <span className={`h-3 w-3 rounded-full ${i <= currentIdx ? "bg-primary" : "bg-muted"}`} />
                <span className={`text-sm ${i <= currentIdx ? "font-medium" : "text-muted-foreground"}`}>{s.label}</span>
              </li>
            ))}
          </ol>
        </Card>

        {data && (data.restaurant || data.partner || data.customer) && (
          <Card className="p-3">
            <LiveTrackingMap tracking={data} />
            {data.updated_at && (
              <div className="text-xs text-muted-foreground text-right mt-2 inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" /> Last updated {new Date(data.updated_at).toLocaleTimeString()}
              </div>
            )}
          </Card>
        )}

        {data?.partner && (
          <Card className="p-4 flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-muted overflow-hidden shrink-0">
              {data.partner.photoUrl && <img src={data.partner.photoUrl} alt={data.partner.name} className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold truncate">{data.partner.name}</div>
              <div className="text-xs text-muted-foreground">Your delivery partner</div>
            </div>
            {data.partner.phone && (
              <a href={`tel:${data.partner.phone}`}>
                <Button variant="hero" size="sm"><Phone className="h-4 w-4 mr-1" /> Call</Button>
              </a>
            )}
          </Card>
        )}

        <div className="flex flex-wrap gap-2 justify-end">
          {data?.restaurant?.phone && (
            <a href={`tel:${data.restaurant.phone}`}><Button variant="outline"><Phone className="h-4 w-4 mr-1" /> Contact Restaurant</Button></a>
          )}
          <Button variant="outline" onClick={() => setReceiptOpen(true)}><Receipt className="h-4 w-4 mr-1" /> View Receipt</Button>
        </div>
        <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}><DialogContent><DialogHeader><DialogTitle>Order receipt</DialogTitle></DialogHeader>{receipt.isLoading ? <Loader2 className="animate-spin text-primary" /> : isNotAvailable(receipt.error) ? <ServerPending feature="Diner receipt" endpoint={receipt.error.endpoint} /> : receipt.error ? <p className="text-sm text-destructive">Your receipt could not load. <Button variant="outline" onClick={() => receipt.refetch()}>Retry</Button></p> : receipt.data ? <div className="space-y-2"><p className="font-semibold">{receipt.data.invoice_number || `Order ${orderId}`}</p><p>{receipt.data.currency || "INR"} {receipt.data.total ?? receipt.data.total_amount ?? "—"}</p>{receipt.data.invoice_date && <p className="text-sm text-muted-foreground">{receipt.data.invoice_date}</p>}</div> : null}</DialogContent></Dialog>
      </div>
    </div>
  );
}
