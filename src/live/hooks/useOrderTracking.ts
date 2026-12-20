import { useQuery } from "@tanstack/react-query";
import { trackingApi } from "@live/lib/api/tracking";

/** Live order tracking. Polling — WebSocket-swap keeps this API stable. */
export function useOrderTracking(orderId: string | number | null, pollingMs = 10_000) {
  return useQuery({
    queryKey: orderId ? ["orderTracking", orderId] : ["orderTracking", "idle"],
    queryFn: () => trackingApi.get(orderId!),
    enabled: !!orderId,
    refetchInterval: pollingMs,
    refetchIntervalInBackground: false,
  });
}
