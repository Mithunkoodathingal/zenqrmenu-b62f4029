import { usePublicRestaurant } from "@/hooks/usePublicRestaurant";
import { ServiceSelector } from "@/components/customer/ServiceSelector";
import { OrderExtras } from "@/components/customer/OrderExtras";
import { FulfillmentDialog } from "@/components/customer/FulfillmentDialog";
import { validSchedule, tipRecipient } from "@/lib/fulfillment";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { demoDinerBlockedAt, DEMO_DINER_REAL_RESTAURANT_MSG } from "@/lib/demo/demoData";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useCart } from "@/context/CartContext";
import { useWorkingHours } from "@/hooks/useWorkingHours";
import { RestaurantAvailabilityBanner } from "@/components/customer/RestaurantAvailabilityBanner";
import { ScheduledOrderPicker, type ScheduleChoice } from "@/components/customer/ScheduledOrderPicker";
import { CartSummary } from "@/components/customer/CartSummary";
import { CheckoutStepper } from "@/components/customer/CheckoutStepper";
import { DeliveryInfoCard } from "@/components/customer/DeliveryInfoCard";
import { OrderTypeBadge } from "@/components/common/OrderType";
import { SavedAddresses, addressCoords, addressText } from "@/components/customer/SavedAddresses";
import { RequireCustomer } from "@/components/customer/RequireCustomer";
import { customerSession, type CustomerAddress } from "@/lib/api/planned";
import { createOrder } from "@/lib/orderApi";
import { cartToOrderItems, scheduleToIso } from "@/lib/checkoutOrder";
import { notify } from "@/lib/notify";
import { PaymentChoice, type PayMethod } from "@/components/customer/PaymentChoice";
import { payOrderOnline } from "@/lib/orderPayment";
import { deliveryApi } from "@/lib/api/delivery";
import { rememberContact, loadProfile } from "@/lib/customerProfile";
import { isRestaurantOpen } from "@/lib/workingHours";
import { DeliveryValidator } from "@/components/maps";

const STEPS = ["Details", "Address", "Schedule", "Review"];

export default function DeliveryPage() {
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
  const [saved, setSaved] = useState<CustomerAddress | null>(cart.fulfillment?.address ?? null);
  const coords = saved ? addressCoords(saved) : null;
  const address = saved && coords ? { ...coords, address: addressText(saved) } : null;
  const [schedule, setSchedule] = useState<ScheduleChoice>(() => sp.get("date") && sp.get("time") ? { mode: "later", date: sp.get("date") ?? "", time: sp.get("time") ?? "" } : cart.fulfillment?.schedule ?? { mode: "asap" });
  const [utensils, setUtensils] = useState(cart.fulfillment?.utensils ?? false);
  const [instructions, setInstructions] = useState(cart.fulfillment?.instructions ?? "");
  useEffect(() => { cart.setFulfillment({ schedule, address: saved, instructions, utensils }); }, [schedule, saved, instructions, utensils]);
  const [timeDialog, setTimeDialog] = useState(false);
  useEffect(() => { if (hours && !isRestaurantOpen(hours).open && schedule.mode === "asap") setTimeDialog(true); }, [hours]);
  useEffect(() => { cart.setMode("delivery"); }, []);
  const switchMode = (next: string) => { if (next === "delivery") return; cart.setMode(next === "delivery" ? "delivery" : "pickup"); cart.setCharges({ tip: 0, delivery: 0 }); navigate(`/${next}?restaurant=${restaurantId}`); };
  const [submitting, setSubmitting] = useState(false);
  const [payMethod, setPayMethod] = useState<PayMethod>("online");

  const quoteQuery = useQuery({
    queryKey: ["delivery-quote", restaurantId, address?.latitude, address?.longitude, cart.totals.subtotal],
    queryFn: () => deliveryApi.quote({
      restaurant_id: restaurantId,
      latitude: address?.latitude ?? 0,
      longitude: address?.longitude ?? 0,
      subtotal: cart.totals.subtotal,
    }),
    enabled: !!restaurantId && !!address && cart.items.length > 0,
    retry: false,
  });

  // Sync delivery charge into cart when quote lands.
  useEffect(() => {
    if (quoteQuery.data) {
      cart.setCharges({ delivery: quoteQuery.data.delivery_charge });
    }
  }, [quoteQuery.data]); // eslint-disable-line

  const open = isRestaurantOpen(hours);
  const publicDetails = restaurantQuery.data;
  const restCoords = publicDetails?.latitude != null && publicDetails.longitude != null
    ? { latitude: publicDetails.latitude, longitude: publicDetails.longitude }
    : null;
  const zone = publicDetails ? { enable_delivery: publicDetails.delivery_available, enable_pickup: publicDetails.pickup_available, max_delivery_km: publicDetails.max_delivery_km, free_delivery_km: publicDetails.free_delivery_km, charge_per_extra_km: publicDetails.charge_per_extra_km, minimum_delivery_order: publicDetails.minimum_delivery_order } : null;
  const insideArea = quoteQuery.data ? quoteQuery.data.inside_area : true;
  const belowMin = quoteQuery.data ? cart.totals.subtotal < quoteQuery.data.minimum_order_amount : false;

  const canPlace = cart.items.length > 0 && !!saved && !!instructions.trim() && validSchedule(hours, schedule) && !!quoteQuery.data && insideArea && !belowMin;

  const placeOrder = async () => {
    if (!canPlace) return;
    if (!saved) return;
    setSubmitting(true);
    rememberContact(phone, email);
    try {
      const order = await createOrder({
        restaurant: restaurantId,
        table: null,
        order_type: "delivery",
        address_id: saved.id,
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        customer_email: email.trim() || undefined,
        scheduled_time: scheduleToIso(schedule),
        utensils_needed: utensils,
        tip_amount: cart.totals.tip,
        tip_recipient: tipRecipient("delivery"),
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
      <SEO title="Delivery Order | ZenQRMenu" description="Order delivery from your favorite restaurant." noindex />
      <Navbar />
      <main className="flex-1 container py-6 space-y-6">
        <header className="flex items-center gap-2">
          <OrderTypeBadge type="delivery" />
          <h1 className="text-2xl font-bold">Delivery Order</h1>
        </header>
        <RestaurantAvailabilityBanner
          hours={hours}
          outsideArea={quoteQuery.data ? !quoteQuery.data.inside_area : false}
          deliveryEnabled={zone?.enable_delivery !== false}
          pickupEnabled={zone?.enable_pickup !== false}
        />
        <RequireCustomer what="delivery">
        <CheckoutStepper steps={STEPS} current={step} />

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            {step === 0 && (
              <Card className="p-4 space-y-3">
                <h2 className="font-semibold">Your details</h2>
                <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" /></div>
                <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" /></div>
                <div><Label>Email (optional)</Label><Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="mt-1" /></div>
                <div className="flex justify-end">
                  <Button disabled={!name.trim() || phone.length < 8} onClick={() => setStep(1)}>
                    Continue <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </Card>
            )}

            {step === 1 && (
              <div className="space-y-3">
                <h2 className="font-semibold">Delivery address</h2>
                <p className="text-xs text-muted-foreground">Pick a saved address or add a new one — you can use your current location on the map.</p>
                <Label htmlFor="delivery-instructions">Delivery instructions</Label>
                <Textarea id="delivery-instructions" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Landmark, gate or handover instructions" />
                <SavedAddresses selectable selectedId={saved?.id ?? null} onSelect={setSaved}
                  defaults={{ recipient_name: name, phone }} />
                {restCoords && zone && zone.max_delivery_km != null && address && (
                  <DeliveryValidator
                    restaurant={restCoords}
                    customer={{ latitude: address.latitude, longitude: address.longitude }}
                    maxKm={zone.max_delivery_km}
                    freeKm={zone.free_delivery_km}
                    chargePerExtraKm={zone.charge_per_extra_km}
                    minimumOrder={zone.minimum_delivery_order}
                    subtotal={cart.totals.subtotal}
                  />
                )}
                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(0)}>Back</Button>
                  <Button disabled={!address || !insideArea || !instructions.trim()} onClick={() => setStep(2)} title={saved && !coords ? "This address needs a map pin" : undefined}>
                    Continue <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <h2 className="font-semibold">Delivery time</h2>
                <ScheduledOrderPicker hours={hours ?? null} value={schedule} onChange={setSchedule} />
                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
                  <Button
                    disabled={schedule.mode === "later" && !schedule.time}
                    onClick={() => setStep(3)}
                  >Review <ArrowRight className="h-4 w-4 ml-1" /></Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <Card className="p-4 space-y-3">
                <h2 className="font-semibold">Review your order</h2>
                <ServiceSelector value="delivery" onChange={switchMode} />
                <p className="text-sm font-medium">{restaurantQuery.data?.name ?? cart.restaurantName ?? `Restaurant #${restaurantId}`}</p>
                <Button variant="outline" onClick={() => setTimeDialog(true)}>{schedule.mode === "asap" ? "ASAP · Change time" : `${schedule.date} · ${schedule.time} · Change`}</Button>
                <OrderExtras mode="delivery" utensils={utensils} onUtensils={setUtensils} tip={cart.totals.tip} onTip={(tip) => cart.setCharges({ tip })} subtotal={cart.totals.subtotal} />
                <DeliveryInfoCard quote={quoteQuery.data ?? null} loading={quoteQuery.isLoading} />
                {quoteQuery.error && <p role="alert" className="text-sm text-destructive">The delivery quote is unavailable. <Button variant="outline" size="sm" onClick={() => quoteQuery.refetch()}>Retry quote</Button></p>}
                <p className="text-sm"><span className="text-muted-foreground">Deliver to:</span> {address?.address}</p>
                <p className="text-sm"><span className="text-muted-foreground">Contact:</span> {name} · {phone}</p>
                <PaymentChoice mode="delivery" value={payMethod} onChange={setPayMethod} />
                <p className="text-sm text-muted-foreground">{instructions}</p>
                {belowMin && quoteQuery.data && (
                  <p className="text-xs text-red-600">
                    Add ₹{(quoteQuery.data.minimum_order_amount - cart.totals.subtotal).toFixed(0)} more to reach the minimum order.
                  </p>
                )}
                {!validSchedule(hours, schedule) && <p className="text-xs text-red-600">Restaurant currently closed — please schedule for later.</p>}
                {demoDinerBlockedAt(restaurantId) && <p role="alert" className="rounded-md border border-primary/40 bg-primary/10 p-3 text-sm">{DEMO_DINER_REAL_RESTAURANT_MSG}</p>}
                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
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
          </aside>
        </div>
        </RequireCustomer>
      </main>
      {timeDialog && <FulfillmentDialog open mode="delivery" hours={hours} onClose={() => setTimeDialog(false)} onConfirm={(v, d) => {
        // Keep the address and instructions chosen in the popup; otherwise the page's sync effect would overwrite them.
        setSchedule(v);
        if (d.address) setSaved(d.address);
        if (d.instructions.trim()) setInstructions(d.instructions);
        setTimeDialog(false);
      }} />}
      <Footer />
    </div>
  );
}
