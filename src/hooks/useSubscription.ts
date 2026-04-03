import { useQuery } from "@tanstack/react-query";
import { fetchSubscriptionStatus, type SubscriptionStatus } from "@/lib/subscriptionApi";

export function useSubscription() {
  return useQuery<SubscriptionStatus>({
    queryKey: ["subscriptionStatus"],
    queryFn: fetchSubscriptionStatus,
    retry: (count, error) => error.message !== "LOGIN_REQUIRED" && count < 2,
    staleTime: 60_000, // cache for 1 min
  });
}

export function useCanAddTable(currentTableCount: number) {
  const { data } = useSubscription();
  if (!data || !data.is_active) return { allowed: false, limit: 0, reason: data?.error || "Subscription expired" };
  if (currentTableCount >= data.table_limit) return { allowed: false, limit: data.table_limit, reason: `You've reached your limit of ${data.table_limit} tables. Upgrade to add more.` };
  return { allowed: true, limit: data.table_limit, reason: "" };
}

export function useCanAddMenuItem(currentItemCount: number) {
  const { data } = useSubscription();
  if (!data || !data.is_active) return { allowed: false, limit: 0, reason: data?.error || "Subscription expired" };
  if (currentItemCount >= data.menu_item_limit) return { allowed: false, limit: data.menu_item_limit, reason: `You've reached your limit of ${data.menu_item_limit} menu items. Upgrade to add more.` };
  return { allowed: true, limit: data.menu_item_limit, reason: "" };
}
