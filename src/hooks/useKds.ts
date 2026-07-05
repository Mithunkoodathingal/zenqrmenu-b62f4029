import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { kdsApi, type KdsOrder, type KdsStatus } from "@/lib/api/kds";

export const KDS_KEYS = { all: ["kds"] as const };

/** Polling KDS feed. Swap to WebSocket later — consumers won't change. */
export function useKdsOrders(pollingMs = 8000) {
  return useQuery<KdsOrder[]>({
    queryKey: KDS_KEYS.all,
    queryFn: () => kdsApi.list(),
    refetchInterval: pollingMs,
    refetchIntervalInBackground: false,
  });
}

export function useUpdateKdsStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string | number; status: KdsStatus }) =>
      kdsApi.updateStatus(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: KDS_KEYS.all });
      const prev = qc.getQueryData<KdsOrder[]>(KDS_KEYS.all);
      if (prev) {
        qc.setQueryData<KdsOrder[]>(
          KDS_KEYS.all,
          prev.map((o) => (o.id === id ? { ...o, status } : o))
        );
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(KDS_KEYS.all, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: KDS_KEYS.all }),
  });
}
