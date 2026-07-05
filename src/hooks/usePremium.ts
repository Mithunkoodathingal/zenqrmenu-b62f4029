import { hasActivePaidSubscription, useSubscription } from "./useSubscription";

/** Central premium gate. Free plan = no delivery / pickup / online payments. */
export function usePremium() {
  const { data, isLoading } = useSubscription();
  const isPremium = hasActivePaidSubscription(data);
  const plan = data?.plan ?? "free";
  return { isPremium, isLoading, plan };
}
