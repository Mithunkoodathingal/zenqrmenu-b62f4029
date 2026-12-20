import { useMemo, useState } from "react";
import { RefreshCcw, Volume2, VolumeX } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { EmptyState } from "@live/components/common/EmptyState";
import { ErrorState } from "@live/components/common/ErrorState";
import { LoadingOverlay } from "@live/components/common/LoadingOverlay";
import { useKdsNewOrderSound, useKdsOrders, useUpdateKdsStatus } from "@live/hooks/useKds";
import type { KdsOrder, KdsOrderType, KdsStatus } from "@live/lib/api/kds";
import { KitchenOrderCard } from "./KitchenOrderCard";
import { notify } from "@live/lib/notify";

const STATUSES: { key: KdsStatus; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "completed", label: "Completed" },
];

const TYPES: { key: KdsOrderType | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "dinein", label: "🍽 Dine-in" },
  { key: "pickup", label: "🛍 Pickup" },
  { key: "delivery", label: "🚚 Delivery" },
];

const SOUND_KEY = "zen_kds_sound";

export default function KitchenBoard() {
  const { data: orders, isLoading, isError, refetch, isFetching } = useKdsOrders();
  const update = useUpdateKdsStatus();
  const [type, setType] = useState<KdsOrderType | "all">("all");
  const [dragId, setDragId] = useState<KdsOrder["id"] | null>(null);
  const [sound, setSound] = useState<boolean>(() => localStorage.getItem(SOUND_KEY) !== "0");

  useKdsNewOrderSound(orders, sound);

  const filtered = useMemo(() => {
    const list = (orders || []).filter((o) => type === "all" || o.order_type === type);
    const rank: Record<string, number> = { urgent: 0, high: 1, normal: 2, low: 3 };
    return list.sort((a, b) => (rank[a.priority ?? "normal"] ?? 2) - (rank[b.priority ?? "normal"] ?? 2));
  }, [orders, type]);

  const byStatus = useMemo(() => {
    const m: Record<KdsStatus, KdsOrder[]> = {
      pending: [], confirmed: [], preparing: [], ready: [], completed: [], cancelled: [],
    };
    filtered.forEach((o) => { if (m[o.status]) m[o.status].push(o); });
    return m;
  }, [filtered]);

  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const onDrop = (status: KdsStatus, e: React.DragEvent) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData("text/plain");
    const id = raw || (dragId != null ? String(dragId) : "");
    setDragId(null);
    if (!id || pendingIds.has(id)) return; // no id, or a move for this order is in flight
    const order = (orders || []).find((o) => String(o.id) === id);
    if (!order || order.status === status) return;
    setPendingIds((s) => new Set(s).add(id));
    const label = STATUSES.find((s) => s.key === status)?.label ?? status;
    update.mutate(
      { id: order.id, status },
      {
        onSuccess: () => notify.success("Order moved", `#${order.id} → ${label}`),
        onError: (err) => notify.error(`Couldn't move #${order.id} to ${label}`, (err as Error).message),
        onSettled: () => setPendingIds((s) => { const n = new Set(s); n.delete(id); return n; }),
      },
    );
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    localStorage.setItem(SOUND_KEY, next ? "1" : "0");
  };

  if (isError) return <ErrorState title="Failed to load kitchen orders" onRetry={() => refetch()} />;

  return (
    <div className="relative space-y-4">
      {isFetching && <LoadingOverlay />}
      <div className="flex flex-wrap items-center gap-2 justify-between">
        <div>
          <h1 className="text-2xl font-bold font-heading">Kitchen Display</h1>
          <p className="text-sm text-muted-foreground">Drag orders across columns to update status. Auto-refreshes every 8s.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {TYPES.map((t) => (
            <Button key={t.key} size="sm" variant={type === t.key ? "hero" : "outline"} onClick={() => setType(t.key)}>
              {t.label}
            </Button>
          ))}
          <Button size="sm" variant="ghost" onClick={toggleSound} title={sound ? "Sound on" : "Sound off"}>
            {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => refetch()}>
            <RefreshCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 text-center text-muted-foreground">Loading…</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No active orders" description="New orders will appear here in real time." />
      ) : (
        <div className="overflow-x-auto -mx-1 px-1">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[repeat(5,minmax(230px,1fr))] gap-3 min-w-0">
          {STATUSES.map((s) => (
            <div
              key={s.key}
              onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; }}
              onDrop={(e) => onDrop(s.key, e)}
              className="bg-muted/40 rounded-lg p-2 min-h-[300px] min-w-[230px] flex flex-col"
            >
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="text-sm font-semibold">{s.label}</span>
                <span className="text-xs text-muted-foreground">{byStatus[s.key].length}</span>
              </div>
              <div className="space-y-2 flex-1">
                {byStatus[s.key].map((o) => (
                  <KitchenOrderCard key={o.id} order={o} onDragStart={setDragId} />
                ))}
              </div>
            </div>
          ))}
        </div>
        </div>
      )}
    </div>
  );
}
