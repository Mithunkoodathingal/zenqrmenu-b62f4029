import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { StatCard } from "@/components/common/StatCard";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingOverlay } from "@/components/common/LoadingOverlay";
import { useModerateReview, useReplyReview, useReviewSummary, useReviews } from "@/hooks/useReviews";
import { notify } from "@/lib/notify";

function Rating({ n }: { n?: number }) {
  if (n == null) return <span className="text-xs text-muted-foreground">—</span>;
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(n) ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground"}`} />
      ))}
      <span className="ml-1 text-xs">{n.toFixed(1)}</span>
    </span>
  );
}

export default function ReviewsManager() {
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "hidden">("all");
  const { data, isLoading, isError, refetch, isFetching } = useReviews(statusFilter === "all" ? undefined : statusFilter);
  const summary = useReviewSummary();
  const reply = useReplyReview();
  const moderate = useModerateReview();
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  if (isError) return <ErrorState title="Failed to load reviews" onRetry={() => refetch()} />;

  return (
    <div className="relative space-y-4">
      {isFetching && <LoadingOverlay />}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold font-heading">Ratings & Reviews</h1>
          <p className="text-sm text-muted-foreground">Read customer feedback, reply publicly, and moderate reviews.</p>
        </div>
        <div className="flex gap-1">
          {(["all", "pending", "approved", "hidden"] as const).map((s) => (
            <Button key={s} size="sm" variant={statusFilter === s ? "hero" : "outline"} onClick={() => setStatusFilter(s)} className="capitalize">
              {s}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Overall"       value={summary.data?.average_restaurant?.toFixed(1) ?? "—"} icon={Star} />
        <StatCard label="Food"          value={summary.data?.average_food?.toFixed(1) ?? "—"}       icon={Star} />
        <StatCard label="Delivery"      value={summary.data?.average_delivery?.toFixed(1) ?? "—"}   icon={Star} />
        <StatCard label="Total Reviews" value={summary.data?.total_reviews ?? 0}                    icon={Star} />
      </div>

      {isLoading ? (
        <div className="py-16 text-center text-muted-foreground">Loading…</div>
      ) : !data?.length ? (
        <EmptyState title="No reviews yet" description="Customer reviews will appear here once orders are completed." />
      ) : (
        <div className="space-y-3">
          {data.map((r) => (
            <Card key={r.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium">{r.customer_name ?? "Customer"}</div>
                  <div className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</div>
                </div>
                <div className="text-right space-y-0.5">
                  <div>Restaurant <Rating n={r.restaurant_rating} /></div>
                  <div>Food <Rating n={r.food_rating} /></div>
                  <div>Delivery <Rating n={r.delivery_rating} /></div>
                </div>
              </div>
              {r.comment && <p className="text-sm">{r.comment}</p>}
              {r.reply && <div className="text-sm bg-muted/60 rounded p-2"><span className="font-medium">Your reply:</span> {r.reply}</div>}
              {!r.reply && (
                <div className="flex gap-2">
                  <Textarea rows={2} placeholder="Reply publicly…" value={drafts[String(r.id)] ?? ""} onChange={(e) => setDrafts({ ...drafts, [String(r.id)]: e.target.value })} />
                  <Button variant="hero" onClick={async () => {
                    const txt = drafts[String(r.id)]?.trim();
                    if (!txt) return notify.error("Reply is empty");
                    try { await reply.mutateAsync({ id: r.id, reply: txt }); notify.success("Reply posted"); }
                    catch (e) { notify.error("Failed", e as Error); }
                  }}>Reply</Button>
                </div>
              )}
              <div className="flex gap-2 justify-end">
                {r.status !== "approved" && <Button size="sm" variant="outline" onClick={() => moderate.mutate({ id: r.id, status: "approved" })}>Approve</Button>}
                {r.status !== "hidden" && <Button size="sm" variant="destructive" onClick={() => moderate.mutate({ id: r.id, status: "hidden" })}>Hide</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
