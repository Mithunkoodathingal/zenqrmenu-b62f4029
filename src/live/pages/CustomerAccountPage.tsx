import { useState } from "react";
import { Link, Navigate, useNavigate } from "@live/router-compat";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, LogOut, Star } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Badge } from "@live/components/ui/badge";
import { Textarea } from "@live/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@live/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@live/components/ui/dialog";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import SEO from "@live/components/SEO";
import { ServerPending } from "@live/components/common/ServerPending";
import { EmptyState } from "@live/components/common/EmptyState";
import { plannedApi, customerSession, isNotAvailable, type CustomerOrderSummary } from "@live/lib/api/planned";
import { normalizeError } from "@live/api/client";
import { notify } from "@live/lib/notify";
import { SavedAddresses } from "@live/components/customer/SavedAddresses";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Switch } from "@live/components/ui/switch";
import type { CustomerMe } from "@live/lib/api/planned";
import { PhotoInput } from "@live/components/common/PhotoInput";
import { Avatar, AvatarFallback, AvatarImage } from "@live/components/ui/avatar";
import { ChangePasswordCard } from "@live/components/customer/ChangePasswordCard";
import { ActiveOrderCard } from "@live/components/customer/ActiveOrderCard";
import { isActiveOrder, kindOf, stagesFor, stageIndex, toStage } from "@live/lib/orderStatus";

function ProfileForm({ me }: { me: CustomerMe }) {
  const qc = useQueryClient();
  const [name, setName] = useState(me.name ?? "");
  const [phone, setPhone] = useState(me.phone ?? "");
  const [optIn, setOptIn] = useState(!!me.marketing_opt_in);
  const photo = useMutation({
    mutationFn: (f: File | null) => plannedApi.uploadMyPhoto(f),
    onSuccess: (m) => {
      const s = customerSession.get();
      if (s) customerSession.set({ ...s, customer: { ...s.customer, ...m } });
      qc.setQueryData(["customer-me"], m);
      notify.success("Photo updated");
    },
    onError: (e) => notify.error(isNotAvailable(e) ? e.message : normalizeError(e).message),
  });
  const save = useMutation({
    mutationFn: () => plannedApi.updateMe({ name: name.trim().slice(0, 150), phone: phone.trim(), marketing_opt_in: optIn }),
    onSuccess: (m) => {
      const s = customerSession.get();
      if (s) customerSession.set({ ...s, customer: { ...s.customer, ...m } });
      qc.setQueryData(["customer-me"], m);
      notify.success("Details saved");
    },
    onError: (e) => notify.error(isNotAvailable(e) ? e.message : normalizeError(e).message),
  });
  return (
    <Card className="p-4 space-y-3 text-sm">
      <div className="flex items-center gap-2">
        <PhotoInput key={me.photo_url ? "photo" : "none"} currentUrl={me.photo_url} name={me.name} onChange={(f) => f && photo.mutate(f)} />
        {photo.isPending && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        {me.photo_url && !photo.isPending && <Button type="button" size="sm" variant="ghost" onClick={() => photo.mutate(null)}>Remove</Button>}
      </div>
      <div><Label htmlFor="me-name">Name</Label><Input id="me-name" value={name} maxLength={150} onChange={(e) => setName(e.target.value)} className="mt-1" /></div>
      <div>
        <Label>Email</Label>
        <p className="mt-1">{me.email} {me.email_verified && <Badge variant="secondary" className="ml-1">Verified</Badge>}</p>
      </div>
      <div><Label htmlFor="me-phone">Mobile number</Label><Input id="me-phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="mt-1" /></div>
      <label className="flex items-center justify-between gap-3 pt-1">
        <span>Email me offers from restaurants I've ordered from
          {me.marketing_opt_in && me.marketing_consent_at && <span className="block text-xs text-muted-foreground">You agreed on {new Date(me.marketing_consent_at).toLocaleDateString()}.</span>}</span>
        <Switch checked={optIn} onCheckedChange={setOptIn} aria-label="Marketing emails" />
      </label>
      <Button disabled={save.isPending} onClick={() => save.mutate()}>
        {save.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Save
      </Button>
    </Card>
  );
}

function QueryState({ q, feature }: { q: { isLoading: boolean; error: unknown }; feature: string }) {
  if (q.isLoading) return <div className="py-8 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>;
  if (isNotAvailable(q.error)) return <ServerPending feature={feature} endpoint={q.error.endpoint} />;
  if (q.error) return <Card className="p-4 text-sm text-destructive">{normalizeError(q.error).message}</Card>;
  return null;
}

function ReviewDialog({ order, onClose }: { order: CustomerOrderSummary | null; onClose: () => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const qc = useQueryClient();
  const elig = useQuery({ queryKey: ["review-elig", order?.id], enabled: !!order, retry: false, queryFn: () => plannedApi.reviewEligibility(order!.id) });
  const submit = useMutation({
    mutationFn: () => plannedApi.submitVerifiedReview(order!.id, { rating, comment: comment.trim() }),
    onSuccess: () => { notify.success("Thanks for your review!"); qc.invalidateQueries({ queryKey: ["my-orders"] }); onClose(); },
    onError: (e) => notify.error(isNotAvailable(e) ? e.message : normalizeError(e).message),
  });
  return (
    <Dialog open={!!order} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Review {order?.restaurant_name}</DialogTitle></DialogHeader>
        {elig.isLoading || elig.error ? <QueryState q={elig} feature="Verified reviews" /> : !elig.data?.eligible ? (
          <p className="text-sm text-muted-foreground">{elig.data?.reason || "This order can't be reviewed."}</p>
        ) : (
          <div className="space-y-3">
            <Badge variant="secondary">Verified order</Badge>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} aria-label={`${n} stars`} onClick={() => setRating(n)}>
                  <Star className={`h-7 w-7 ${n <= rating ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                </button>
              ))}
            </div>
            <Textarea maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was your food?" />
            <p className="text-xs text-muted-foreground">You can edit your review for 7 days.</p>
          </div>
        )}
        <DialogFooter>
          <Button disabled={!elig.data?.eligible || rating === 0 || submit.isPending} onClick={() => submit.mutate()}>
            {submit.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Submit review
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function CustomerAccountPage() {
  const nav = useNavigate();
  const session = customerSession.get();
  const me = useQuery({ queryKey: ["customer-me"], enabled: !!session, retry: false, queryFn: plannedApi.me });
  const orders = useQuery({ queryKey: ["my-orders"], enabled: !!session, retry: false, queryFn: plannedApi.myOrders, refetchInterval: 15_000 });
  const active = (orders.data ?? []).filter((o) => kindOf(o.order_type) !== "dinein" && isActiveOrder(o));
  const [reviewing, setReviewing] = useState<CustomerOrderSummary | null>(null);
  if (!session) return <Navigate to="/account/login" replace />;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="My Account | OrbitDine" description="Your orders, reviews and details." noindex />
      <Navbar />
      <main className="flex-1 container max-w-3xl py-6 space-y-5">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              {(me.data?.photo_url ?? session.customer.photo_url) && <AvatarImage src={(me.data?.photo_url ?? session.customer.photo_url)!} alt="Your photo" className="object-cover" />}
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">{(session.customer.name || session.customer.email).slice(0, 1).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">Hi, {session.customer.name || session.customer.email}</h1>
              <p className="text-sm text-muted-foreground">{session.customer.email}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => { customerSession.clear(); nav("/account/login"); }}>
            <LogOut className="h-4 w-4 mr-2" />Sign out
          </Button>
        </header>
        {active.length > 0 && (
          <section aria-labelledby="active-orders" className="space-y-3">
            <h2 id="active-orders" className="text-lg font-semibold">Active orders</h2>
            {active.map((o) => <ActiveOrderCard key={o.id} order={o} />)}
          </section>
        )}
        <Tabs defaultValue="orders">
          <Button asChild variant="link" size="sm"><Link to="/profile?device=1">Saved on this device</Link></Button>
          <TabsList><TabsTrigger value="orders">Order history</TabsTrigger><TabsTrigger value="addresses">Addresses</TabsTrigger><TabsTrigger value="profile">My details</TabsTrigger></TabsList>
          <TabsContent value="orders" className="space-y-3 mt-4">
            <QueryState q={orders} feature="Order history" />
            {orders.data && orders.data.length === 0 && <EmptyState title="No orders yet" description="Orders you place while signed in show up here." />}
            {orders.data?.map((o) => (
              <Card key={o.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{o.restaurant_name} <span className="text-muted-foreground font-normal">#{o.order_number ?? o.id}</span></p>
                  <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()} · {o.order_type}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{toStage(o.status) === "cancelled" ? "Cancelled" : stagesFor(kindOf(o.order_type))[Math.max(0, stageIndex(toStage(o.status), kindOf(o.order_type)))].label}</Badge>
                  <span className="font-semibold">₹{o.total_price}</span>
                  {kindOf(o.order_type) !== "dinein" && isActiveOrder(o) && (
                    <Button asChild size="sm" variant="outline"><Link to={`/track/${o.id}`}>Track</Link></Button>
                  )}
                  {o.can_review && !o.reviewed && <Button size="sm" onClick={() => setReviewing(o)}>Rate</Button>}
                  {o.reviewed && <Badge variant="secondary">Reviewed</Badge>}
                </div>
              </Card>
            ))}
          </TabsContent>
          <TabsContent value="addresses" className="mt-4"><SavedAddresses /></TabsContent>
          <TabsContent value="profile" className="mt-4">
            <QueryState q={me} feature="Customer profile" />
            {me.data && <ProfileForm me={me.data} />}
            {me.data && <ChangePasswordCard />}
          </TabsContent>
        </Tabs>
      </main>
      <ReviewDialog order={reviewing} onClose={() => setReviewing(null)} />
      <Footer />
    </div>
  );
}
