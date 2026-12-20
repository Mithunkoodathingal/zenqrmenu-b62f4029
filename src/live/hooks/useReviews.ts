import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reviewsApi } from "@live/lib/api/reviews";

const KEYS = { list: ["reviews"] as const, summary: ["reviewSummary"] as const };

export function useReviews(status?: string) {
  return useQuery({ queryKey: [...KEYS.list, status ?? "all"], queryFn: () => reviewsApi.list(status ? { status } : undefined) });
}
export function useReviewSummary() {
  return useQuery({ queryKey: KEYS.summary, queryFn: reviewsApi.summary });
}
export function useReplyReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reply }: { id: string | number; reply: string }) => reviewsApi.reply(id, reply),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.list }),
  });
}
export function useModerateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string | number; status: "approved" | "hidden" }) =>
      reviewsApi.moderate(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.list }),
  });
}
