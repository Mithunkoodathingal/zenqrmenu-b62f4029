import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { kdsApi, type KdsOrder, type KdsPriority, type KdsStatus } from "@live/lib/api/kds";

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

/** Play a short beep whenever a new order id appears in the KDS feed. */
export function useKdsNewOrderSound(orders: KdsOrder[] | undefined, enabled: boolean) {
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!orders) return;
    if (seen.current === null) {
      seen.current = new Set(orders.map((o) => String(o.id)));
      return;
    }
    let hasNew = false;
    for (const o of orders) {
      const k = String(o.id);
      if (!seen.current.has(k) && (o.status === "pending" || o.status === "confirmed")) {
        seen.current.add(k);
        hasNew = true;
      }
    }
    if (hasNew && enabled) {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 880;
        gain.gain.value = 0.15;
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.18);
      } catch { /* audio blocked */ }
    }
  }, [orders, enabled]);
}

export function useUpdateKdsStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["kds", "status"],
    mutationFn: ({ id, status }: { id: string | number; status: KdsStatus }) =>
      kdsApi.updateStatus(id, status),
    onMutate: async ({ id, status }) => {
      // Cancel in-flight polls so stale data can't overwrite the optimistic move.
      await qc.cancelQueries({ queryKey: KDS_KEYS.all });
      const prev = qc.getQueryData<KdsOrder[]>(KDS_KEYS.all);
      if (prev) qc.setQueryData<KdsOrder[]>(KDS_KEYS.all, prev.map((o) => (String(o.id) === String(id) ? { ...o, status } : o)));
      return { prev };
    },
    onSuccess: (server, { id, status }) => {
      // Reconcile with the server's authoritative status.
      const confirmed = (server as { status?: string })?.status ?? status;
      qc.setQueryData<KdsOrder[]>(KDS_KEYS.all, (list) =>
        list?.map((o) => (String(o.id) === String(id) ? { ...o, status: confirmed as KdsStatus } : o)),
      );
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(KDS_KEYS.all, ctx.prev),
    onSettled: () => {
      // Only refetch once no other move is still pending.
      if (qc.isMutating({ mutationKey: ["kds", "status"] }) <= 1) qc.invalidateQueries({ queryKey: KDS_KEYS.all });
    },
  });
}

export function useUpdateKdsPriority() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, priority }: { id: string | number; priority: KdsPriority }) =>
      kdsApi.updatePriority(id, priority),
    onMutate: async ({ id, priority }) => {
      await qc.cancelQueries({ queryKey: KDS_KEYS.all });
      const prev = qc.getQueryData<KdsOrder[]>(KDS_KEYS.all);
      if (prev) qc.setQueryData<KdsOrder[]>(KDS_KEYS.all, prev.map((o) => (o.id === id ? { ...o, priority } : o)));
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(KDS_KEYS.all, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: KDS_KEYS.all }),
  });
}

export function useUpdateKdsKitchenNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: string | number; note: string }) =>
      kdsApi.updateKitchenNote(id, note),
    onSuccess: () => qc.invalidateQueries({ queryKey: KDS_KEYS.all }),
  });
}
