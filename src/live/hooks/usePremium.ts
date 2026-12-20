import { useSubscriptionCenter } from "./useSubscriptionCenter";
import { hasFeature } from "@live/lib/subscriptions/model";
/** Delivery and pickup are available on Growth, Pro and configured trials. */
export function usePremium() {
  const { state, loading } = useSubscriptionCenter();
  return {
    isPremium: !!state && hasFeature(state, "delivery"),
    isLoading: loading,
    plan: state?.tier ?? "expired",
  };
}
