import { getToken } from "@live/lib/auth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { subscriptionCenterApi } from "@live/lib/api/subscriptionCenter";
export function useSubscriptionCenter() {
  const client = useQueryClient();
  const state = useQuery({
    queryKey: ["currentPlan"],
    enabled: !!getToken(),
    queryFn: subscriptionCenterApi.currentPlan,
    refetchInterval: 15000,
  });
  const usage = useQuery({
    queryKey: ["planUsage"],
    enabled: !!getToken(),
    queryFn: subscriptionCenterApi.usage,
    refetchInterval: 15000,
  });
  const refresh = async () => {
    await Promise.all(
      ["currentPlan", "planUsage", "subscriptionStatus", "planInvoices"].map((key) =>
        client.invalidateQueries({ queryKey: [key] }),
      ),
    );
  };
  return {
    state: state.data,
    usage: usage.data,
    loading: state.isLoading,
    error: state.error,
    refresh,
  };
}
