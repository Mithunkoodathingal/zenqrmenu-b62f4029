import { Link, useLocation } from "@live/router-compat";
import { customerSession, isNotAvailable } from "@live/lib/api/planned";
import { ServerPending } from "@live/components/common/ServerPending";
import { canUseCustomerBenefits } from "@live/lib/customerRules";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Star, Loader2, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Textarea } from "@live/components/ui/textarea";
import { Label } from "@live/components/ui/label";
import { reviewsApi, type PublicReviewList } from "@live/lib/api/reviews";

const schema = z.object({
  rating: z.number().int().min(1, "Please choose a star rating.").max(5),
  customer_name: z.string().trim().max(120, "Name must be under 120 characters."),
  customer_email: z.union([z.literal(""), z.string().trim().email("Enter a valid email.").max(254)]),
  comment: z.string().trim().max(1000, "Comment must be under 1000 characters."),
});

function Stars({ value, size = 4 }: { value: number; size?: number }) {
  return (
    <span className="flex" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`h-${size} w-${size} ${n <= Math.round(value) ? "fill-primary text-primary" : "text-muted-foreground/40"}`} />
      ))}
    </span>
  );
}

/**
 * Reviews are per branch: a diner sees and writes reviews only for the branch whose menu is open
 * (`branchId`). Without one, the server answers for the restaurant's main branch.
 */
export function PublicReviews({ restaurantId, lastOrderId, branchId, branchName }: { restaurantId: number | string; lastOrderId?: number; branchId?: number | string | null; branchName?: string | null }) {
  const location = useLocation();
  const eligible = canUseCustomerBenefits(customerSession.get());
  const [pending, setPending] = useState<string | null>(null);
  const [data, setData] = useState<PublicReviewList | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoadError(null);
    reviewsApi.publicList(restaurantId, branchId).then(setData).catch((e) => setLoadError(e instanceof Error ? e.message : "Couldn't load reviews."));
  };
  useEffect(load, [restaurantId, branchId]);
  const shownBranch = branchName ?? data?.branch_name ?? null;
  useEffect(() => {
    const h = () => { setOpen(true); setTimeout(() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); };
    window.addEventListener("open-review-form", h);
    return () => window.removeEventListener("open-review-form", h);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eligible) return;
    const parsed = schema.safeParse({ rating, customer_name: name, customer_email: email, comment });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => { errs[String(i.path[0])] = i.message; });
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await reviewsApi.submit(restaurantId, {
        rating,
        comment: parsed.data.comment || undefined,
        customer_name: parsed.data.customer_name || undefined,
        customer_email: parsed.data.customer_email || undefined,
        order_id: lastOrderId,
        branch_id: branchId ?? data?.branch_id ?? null,
      });
      toast.success("Thanks for your review!");
      setOpen(false); setRating(0); setName(""); setEmail(""); setComment("");
      load();
    } catch (err) {
      if (isNotAvailable(err)) setPending(err.endpoint);
      toast.error(err instanceof Error ? err.message : "Couldn't submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="max-w-lg mx-auto px-4 pb-32 pt-2" aria-labelledby="reviews-heading">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 id="reviews-heading" className="text-lg font-bold font-heading">Reviews</h2>
          {shownBranch && <p className="text-xs text-muted-foreground">For the {shownBranch} branch</p>}
          {data && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Stars value={data.average_rating} />
              <span>{data.average_rating.toFixed(1)} · {data.count} {data.count === 1 ? "review" : "reviews"}</span>
            </div>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={() => setOpen((o) => !o)}>
          <MessageSquare className="h-4 w-4 mr-1.5" /> Write a Review
        </Button>
      </div>

      {pending && <ServerPending feature="Verified order reviews" endpoint={pending} />}
      {open && !eligible && <Button asChild variant="outline" className="mb-4 w-full"><Link to={`/account/login?next=${encodeURIComponent(location.pathname + location.search)}`}>Sign in to review your order</Link></Button>}
      {open && eligible && !lastOrderId && <Button asChild variant="outline" className="mb-4 w-full"><Link to="/account">Choose a completed order to review</Link></Button>}
      {open && eligible && !!lastOrderId && (
        <Card className="p-4 mb-4">
          <form onSubmit={submit} className="space-y-3" noValidate>
            <div>
              <Label className="text-xs">Your rating</Label>
              <div className="flex gap-1 mt-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)}>
                    <Star className={`h-7 w-7 transition-colors ${n <= rating ? "fill-primary text-primary" : "text-muted-foreground/40 hover:text-primary/60"}`} />
                  </button>
                ))}
              </div>
              {errors.rating && <p className="text-xs text-destructive mt-1">{errors.rating}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="rv-name" className="text-xs">Name</Label>
                <Input id="rv-name" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} className="h-8 text-sm" />
                {errors.customer_name && <p className="text-xs text-destructive mt-1">{errors.customer_name}</p>}
              </div>
              <div>
                <Label htmlFor="rv-email" className="text-xs">Email (optional)</Label>
                <Input id="rv-email" type="email" value={email} maxLength={254} onChange={(e) => setEmail(e.target.value)} className="h-8 text-sm" />
                {errors.customer_email && <p className="text-xs text-destructive mt-1">{errors.customer_email}</p>}
              </div>
            </div>
            <div>
              <Label htmlFor="rv-comment" className="text-xs">Comment</Label>
              <Textarea id="rv-comment" value={comment} maxLength={1000} onChange={(e) => setComment(e.target.value)} rows={3} className="text-sm" />
              {errors.comment && <p className="text-xs text-destructive mt-1">{errors.comment}</p>}
            </div>
            {shownBranch && <p className="text-xs text-muted-foreground">Your review will be posted for the {shownBranch} branch, where this order was served.</p>}
            <Button type="submit" variant="hero" className="w-full" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Review"}
            </Button>
          </form>
        </Card>
      )}

      {loadError && (
        <p className="text-sm text-destructive">{loadError} <button className="underline" onClick={load}>Retry</button></p>
      )}
      {!data && !loadError && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
      {data && data.reviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet. Be the first!</p>}
      <div className="space-y-3">
        {data?.reviews.map((r) => (
          <Card key={r.id} className="p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{r.customer_name || "Customer"}</span>
              <Stars value={r.restaurant_rating ?? 0} size={3} />
            </div>
            {r.comment && <p className="text-sm text-muted-foreground mt-1 break-words">{r.comment}</p>}
            {r.reply && <p className="text-xs mt-2 border-l-2 border-primary pl-2"><span className="font-semibold">Restaurant: </span>{r.reply}</p>}
          </Card>
        ))}
      </div>
    </section>
  );
}
