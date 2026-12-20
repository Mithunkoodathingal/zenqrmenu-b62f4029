import { useQuery } from "@tanstack/react-query";
import { fetchSubscriptionStatus, type SubscriptionStatus } from "@live/lib/subscriptionApi";
import { getStoredUser } from "@live/lib/auth";

const SUBSCRIPTION_STORAGE_KEY = "zen_subscription_status";
const UNLIMITED_LIMIT = Number.MAX_SAFE_INTEGER;

type StoredSubscriptionStatus = SubscriptionStatus & {
  _ownerKey?: string;
};

type SubscriptionPlanSnapshot = {
  name: string;
  table_limit?: number;
  features?: string[] | string;
};

function normalizePlanName(plan?: string | null) {
  return plan?.trim().toLowerCase() ?? "";
}

function getSubscriptionOwnerKey() {
  const user = getStoredUser();
  return user?.email || user?.username || "";
}

function hasUnlimitedItems(features?: string[] | string) {
  const featureList = Array.isArray(features)
    ? features
    : typeof features === "string"
      ? features.split(",")
      : [];

  return featureList.some((feature) => /unlimited.*(item|items|categories)/i.test(feature));
}

export function persistSubscriptionStatus(status: SubscriptionStatus) {
  const ownerKey = getSubscriptionOwnerKey();

  if (!ownerKey) {
    localStorage.removeItem(SUBSCRIPTION_STORAGE_KEY);
    return;
  }

  localStorage.setItem(
    SUBSCRIPTION_STORAGE_KEY,
    JSON.stringify({ ...status, _ownerKey: ownerKey } satisfies StoredSubscriptionStatus),
  );
}

export function clearStoredSubscriptionStatus() {
  localStorage.removeItem(SUBSCRIPTION_STORAGE_KEY);
}

const DEFAULT_TABLE_LIMITS: Record<string, number> = {
  free: 1,
  basic: 10,
  pro: 10,
  standard: 20,
  enterprise: 100,
};

export function persistPlanSubscription(plan: SubscriptionPlanSnapshot) {
  const normalizedPlan = normalizePlanName(plan.name);
  const tableLimit = plan.table_limit ?? DEFAULT_TABLE_LIMITS[normalizedPlan] ?? 1;
  const snapshot: SubscriptionStatus = {
    plan: normalizedPlan,
    table_limit: tableLimit,
    menu_item_limit: hasUnlimitedItems(plan.features) ? UNLIMITED_LIMIT : UNLIMITED_LIMIT,
    is_active: true,
  };

  persistSubscriptionStatus(snapshot);
}

export function getStoredSubscriptionStatus(): SubscriptionStatus | undefined {
  try {
    const raw = localStorage.getItem(SUBSCRIPTION_STORAGE_KEY);
    if (!raw) return undefined;

    const parsed = JSON.parse(raw) as StoredSubscriptionStatus;
    const ownerKey = getSubscriptionOwnerKey();

    if (!ownerKey || !parsed._ownerKey || parsed._ownerKey !== ownerKey) {
      return undefined;
    }

    const { _ownerKey, ...status } = parsed;
    return status;
  } catch {
    return undefined;
  }
}

export function isUnlimitedLimit(limit: number) {
  return !Number.isFinite(limit) || limit >= UNLIMITED_LIMIT;
}

export function isEffectivelyUnlimited(limit: number) {
  return limit === 0 || isUnlimitedLimit(limit);
}

export function hasActiveSubscription(status?: SubscriptionStatus) {
  if (!status) return false;
  const normalizedPlan = normalizePlanName(status.plan);
  if (!status.is_active || !normalizedPlan) return false;
  if ((status.error || "").toLowerCase().includes("no subscription")) return false;
  return true;
}

export function hasActivePaidSubscription(status?: SubscriptionStatus) {
  if (!status || !hasActiveSubscription(status)) return false;
  const normalizedPlan = normalizePlanName(status.plan);
  if (["free", "starter"].includes(normalizedPlan)) return false;
  return (
    status.table_limit > 0 ||
    status.menu_item_limit > 0 ||
    isUnlimitedLimit(status.table_limit) ||
    isUnlimitedLimit(status.menu_item_limit)
  );
}

export function useSubscription() {
  return useQuery<SubscriptionStatus>({
    queryKey: ["subscriptionStatus"],
    queryFn: async () => {
      try {
        const status = await fetchSubscriptionStatus();
        persistSubscriptionStatus(status);
        return status;
      } catch (error) {
        clearStoredSubscriptionStatus();
        throw error;
      }
    },
    initialData: getStoredSubscriptionStatus,
    retry: (count, error) => error.message !== "LOGIN_REQUIRED" && count < 2,
    staleTime: 0,
  });
}

export function useCanAddTable(currentTableCount: number) {
  const { data, isError } = useSubscription();
  if (isError || !data) return { allowed: true, limit: UNLIMITED_LIMIT, reason: "" };
  if (!hasActiveSubscription(data))
    return {
      allowed: false,
      limit: 0,
      reason: data.error || "No active subscription. Please subscribe to a plan first.",
    };
  if (!isUnlimitedLimit(data.table_limit) && currentTableCount >= data.table_limit) {
    return {
      allowed: false,
      limit: data.table_limit,
      reason: `You've reached your limit of ${data.table_limit} tables. Upgrade to add more.`,
    };
  }
  return { allowed: true, limit: data.table_limit, reason: "" };
}

export function useCanAddMenuItem(currentItemCount: number) {
  const { data, isError } = useSubscription();
  if (isError || !data) return { allowed: true, limit: UNLIMITED_LIMIT, reason: "" };
  if (!hasActiveSubscription(data))
    return {
      allowed: false,
      limit: 0,
      reason: data.error || "No active subscription. Please subscribe to a plan first.",
    };
  if (!isUnlimitedLimit(data.menu_item_limit) && currentItemCount >= data.menu_item_limit)
    return {
      allowed: false,
      limit: data.menu_item_limit,
      reason: `You've reached your limit of ${data.menu_item_limit} menu items. Upgrade to add more.`,
    };
  return { allowed: true, limit: data.menu_item_limit, reason: "" };
}
