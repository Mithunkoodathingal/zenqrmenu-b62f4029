import { usePublicRestaurant } from "@live/hooks/usePublicRestaurant";
import { ServiceSelector } from "@live/components/customer/ServiceSelector";
import { OrderExtras } from "@live/components/customer/OrderExtras";
import { FulfillmentDialog } from "@live/components/customer/FulfillmentDialog";
import { validSchedule, tipRecipient } from "@live/lib/fulfillment";
import { Textarea } from "@live/components/ui/textarea";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "@live/router-compat";
import { ArrowRight, MapPin, Loader2 } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { demoDinerBlockedAt, DEMO_DINER_REAL_RESTAURANT_MSG } from "@live/lib/demo/demoData";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import SEO from "@live/components/SEO";
import { useCart } from "@live/context/CartContext";
import { useWorkingHours } from "@live/hooks/useWorkingHours";
import { RestaurantAvailabilityBanner } from "@live/components/customer/RestaurantAvailabilityBanner";
import { ScheduledOrderPicker, type ScheduleChoice } from "@live/components/customer/ScheduledOrderPicker";
import { CartSummary } from "@live/components/customer/CartSummary";
import { CheckoutStepper } from "@live/components/customer/CheckoutStepper";
import { OrderTypeBadge } from "@live/components/common/OrderType";
import { rememberContact, loadProfile } from "@live/lib/customerProfile";
import { isRestaurantOpen } from "@live/lib/workingHours";
import { RequireCustomer } from "@live/components/customer/RequireCustomer";
import { customerSession } from "@live/lib/api/planned";
import { createOrder } from "@live/lib/orderApi";
import { cartToOrderItems, scheduleToIso } from "@live/lib/checkoutOrder";
import { notify } from "@live/lib/notify";
import { PaymentChoice, type PayMethod } from "@live/components/customer/PaymentChoice";
import { payOrderOnline } from "@live/lib/orderPayment";

const STEPS = ["Details", "Schedule", "Review"];

export default function PickupPage() {
  const cart = useCart();
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const restaurantId = Number(sp.get("restaurant") ?? cart.restaurantId ?? 0);
  const restaurantQuery = usePublicRestaurant(restaurantId);
  const hours = restaurantQuery.data?.working_hours;

  const [step, setStep] = useState(0);
  const profile = useMemo(() => loadProfile(), []);
  const me = customerSession.get()?.customer;
  const [name, setName] = useState(me?.name || profile.name || "");
  const [phone, setPhone] = useState(me?.phone || profile.phone || profile.savedPhones[0] || "");
  const [email, setEmail] = useState(me?.email || profile.email || profile.savedEmails[0] || "");
  const [schedule, setSchedule] = useState<ScheduleChoice>(() => sp.get("date") && sp.get("time") ? { mode: "later", date: sp.get("date") ?? "", time: sp.get("time") ?? "" } : cart.fulfillment?.schedule ?? { mode: "asap" });
  const [utensils, setUtensils] = useState(cart.fulfillment?.utensils ?? false);
  const [instructions, setInstructions] = useState(cart.fulfillment?.instructions ?? "");
  useEffect(() => { cart.setFulfillment({ schedule, utensils }); }, [schedule, utensils]);
  const [timeDialog, setTimeDialog] = useState(false);
  useEffect(() => { if (hours && !isRestaurantOpen(hours).open && schedule.mode === "asap") setTimeDialog(true); }, [hours]);
  useEffect(() => { cart.setMode("pickup"); }, []);
  const switchMode = (next: string) => { if (next === "pickup") return; cart.setMode(next === "delivery" ? "delivery" : "pickup"); cart.setCharges({ tip: 0, delivery: 0 }); navigate(`/${next}?restaurant=${restaurantId}`); };
  const [submitting, setSubmitting] = useState(false);
  const [payMethod, setPayMethod] = useState<PayMethod>("online");

  const open = isRestaurantOpen(hours);
  const canContinue0 = name.trim() && phone.trim().length >= 8;
  const canContinue1 = schedule.mode === "asap" || (schedule.mode === "later" && !!schedule.time);
  const canPlace = cart.items.length > 0 && validSchedule(hours, schedule);

  const placeOrder = async () => {
    if (!canPlace) return;
    setSubmitting(true);
    rememberContact(phone, email);
    try {
      const order = await createOrder({
        restaurant: restaurantId,
        table: null,
        order_type: "pickup",
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        customer_email: email.trim() || undefined,
        scheduled_time: scheduleToIso(schedule),
        utensils_needed: utensils,
        tip_amount: cart.totals.tip,
        tip_recipient: tipRecipient("pickup"),
        customer_note: instructions.trim() || undefined,
        items: cartToOrderItems(cart.items),
        // Server re-validates the code and recomputes the discount.
        ...(cart.charges.couponCode ? { coupon_code: cart.charges.couponCode } : {}),
        payment_method: payMethod,
      } as Parameters<typeof createOrder>[0]);
      cart.clear();
      if (order?.id && payMethod === "online") {
        try {
          const r = await payOrderOnline({ id: order.id, restaurant_name: restaurantQuery.data?.name }, { name: name.trim(), email: email.trim(), contact: phone.trim() });
          if (r === "paid") notify.success("Payment received");
          else if (r === "demo-paid") notify.success("Demo payment done — no money was charged");
          else notify.info("Order placed. You can pay from the tracking page.");
        } catch (e) {
          notify.error(e instanceof Error ? e.message : "Payment didn't go through. You can retry from the tracking page.");
        }
      }
      navigate(order?.id ? `/track/${order.id}` : "/account");
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Couldn't place the order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="Pickup Order | OrbitDine" description="Order and pick up from your favorite restaurant." noindex />
      <Navbar />
      <main className="flex-1 container py-6 space-y-6">
        <header className="flex items-center gap-2">
          <OrderTypeBadge type="pickup" />
          <h1 className="text-2xl font-bold">Pickup Order</h1>
        </header>
        <RestaurantAvailabilityBanner hours={hours} pickupEnabled deliveryEnabled />
        <RequireCustomer what="for pickup">
        <CheckoutStepper steps={STEPS} current={step} />

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            {step === 0 && (
              <Card className="p-4 space-y-3">
                <h2 className="font-semibold">Your details</h2>
                <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="mt-1" /></div>
                <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" className="mt-1" /></div>
                <div><Label>Email (optional)</Label><Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="mt-1" /></div>
                <div className="flex justify-end">
                  <Button disabled={!canContinue0} onClick={() => setStep(1)}>Continue <ArrowRight className="h-4 w-4 ml-1" /></Button>
                </div>
              </Card>
            )}
            {step === 1 && (
              <div className="space-y-3">
                <h2 className="font-semibold">Pickup time</h2>
                <ScheduledOrderPicker hours={hours ?? null} value={schedule} onChange={setSchedule} />
                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(0)}>Back</Button>
                  <Button disabled={!canContinue1} onClick={() => setStep(2)}>Review <ArrowRight className="h-4 w-4 ml-1" /></Button>
                </div>
              </div>
            )}
            {step === 2 && (
              <Card className="p-4 space-y-3">
                <h2 className="font-semibold">Review your order</h2>
                <ServiceSelector value="pickup" onChange={switchMode} />
                <p className="text-sm font-medium">{restaurantQuery.data?.name ?? cart.restaurantName ?? `Restaurant #${restaurantId}`}</p>
                <Button variant="outline" onClick={() => setTimeDialog(true)}>{schedule.mode === "asap" ? "ASAP · Change time" : `${schedule.date} · ${schedule.time} · Change`}</Button>
                <OrderExtras mode="pickup" utensils={utensils} onUtensils={setUtensils} tip={cart.totals.tip} onTip={(tip) => cart.setCharges({ tip })} subtotal={cart.totals.subtotal} />
                <p className="text-sm text-muted-foreground">
                  Pickup {schedule.mode === "asap" ? "ASAP" : `on ${schedule.date} at ${schedule.time}`}
                </p>
                <PaymentChoice mode="pickup" value={payMethod} onChange={setPayMethod} />
                <p className="text-sm"><span className="text-muted-foreground">Contact:</span> {name} · {phone}</p>
                {!validSchedule(hours, schedule) && <p className="text-xs text-red-600">Restaurant is currently closed — please schedule for later.</p>}
                {demoDinerBlockedAt(restaurantId) && <p role="alert" className="rounded-md border border-primary/40 bg-primary/10 p-3 text-sm">{DEMO_DINER_REAL_RESTAURANT_MSG}</p>}
                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
                  <Button disabled={!canPlace || submitting || demoDinerBlockedAt(restaurantId)} onClick={placeOrder}>
                    {submitting ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : null} {payMethod === "online" ? "Place order & pay" : "Place order"}
                  </Button>
                </div>
              </Card>
            )}
          </div>
          <aside className="space-y-3">
            <h2 className="font-semibold text-sm">Order summary</h2>
            <CartSummary />
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" /> Restaurant #{restaurantId || "—"}
            </p>
          </aside>
        </div>
        </RequireCustomer>
      </main>
      {timeDialog && <FulfillmentDialog open mode="pickup" hours={hours} onClose={() => setTimeDialog(false)} onConfirm={(v) => { setSchedule(v); setTimeDialog(false); }} />}
      <Footer />
    </div>
  );
}
