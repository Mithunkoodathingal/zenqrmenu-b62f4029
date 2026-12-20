import { FeatureGate } from "@live/components/subscription/FeatureGate";
import { TAB_FEATURES } from "@live/lib/subscriptions/model";
import { DEMO_FORCED } from "@live/lib/runtimeConfig";
import DeliveryWallet from "@live/components/logistics/DeliveryWallet";
import {
  BranchesManager,
  RecipesManager,
  PaymentIncentiveSettings,
} from "@live/components/dashboard/PlannedOwnerTools";
import { BookOpen, Store, Megaphone } from "lucide-react";
import MarketingManager from "@live/components/marketing/MarketingManager";
import { BranchPayments } from "@live/components/payments/BranchPayments";
import { useState, useEffect, useLayoutEffect } from "react";
import { useTranslation } from "react-i18next";
import PortalShell from "@live/components/layout/PortalShell";
import SEO from "@live/components/SEO";
import { useNavigate, useSearchParams } from "@live/router-compat";
import BIDashboard from "@live/components/analytics/BIDashboard";
import {
  QrCode,
  Utensils,
  Settings,
  BarChart3,
  Crown,
  ClipboardList,
  CreditCard,
  MapPin,
  Bike,
  Receipt as ReceiptIcon,
  RefreshCcw,
  FileDown,
  Wallet,
  ChefHat,
  Package,
  Ticket,
  Star,
  Bell,
  Users,
  LayoutDashboard,
  Truck,
} from "lucide-react";
import MenuManager from "@live/components/dashboard/MenuManager";
import OrdersManager from "@live/components/dashboard/OrdersManager";
import QRManager from "@live/components/dashboard/QRManager";
import RestaurantSettings from "@live/components/dashboard/RestaurantSettings";
import RestaurantLocationSettings from "@live/components/dashboard/RestaurantLocationSettings";
import DeliveryZoneSettings from "@live/components/dashboard/DeliveryZoneSettings";
import PaymentSettings from "@live/components/dashboard/PaymentSettings";
import PaymentHistory from "@live/components/dashboard/PaymentHistory";
import RefundsPage from "@live/components/dashboard/RefundsPage";
import ReceiptsPage from "@live/components/dashboard/ReceiptsPage";
import ReportsPage from "@live/components/dashboard/ReportsPage";
import OnboardingWizard from "@live/components/dashboard/OnboardingWizard";
import DashboardWidgets from "@live/components/dashboard/DashboardWidgets";
import CateringManager from "@live/components/dashboard/CateringManager";
import DeliveryDispatch from "@live/components/dashboard/DeliveryDispatch";
import KitchenBoard from "@live/components/kitchen/KitchenBoard";
import PartnerManager from "@live/components/delivery/PartnerManager";
import InventoryManager from "@live/components/inventory/InventoryManager";
import CouponsManager from "@live/components/coupons/CouponsManager";
import ReviewsManager from "@live/components/reviews/ReviewsManager";
import NotificationsHub from "@live/components/notifications/NotificationsHub";
import StaffManager from "@live/components/staff/StaffManager";
import SubscriptionCenter from "@live/components/subscription/SubscriptionCenter";
import { GlobalSearch } from "@live/components/common/GlobalSearch";
import { BranchSelector } from "@live/components/branches/BranchSelector";
import { useBranches } from "@live/context/BranchContext";
import { setBranchScope } from "@live/lib/branchScope";
import { BRANCH_TABS, SINGLE_BRANCH_TABS, homeForRole } from "@live/lib/staffAccess";
import {
  getStoredUser,
  getToken,
  setStoredUser,
  clearStoredUser,
  clearToken,
} from "@live/lib/auth";
import { apiGetUser, apiLogout } from "@live/lib/api";
import { fetchOrders } from "@live/lib/orderApi";
import {
  clearStoredSubscriptionStatus,
  hasActiveSubscription,
  useSubscription,
} from "@live/hooks/useSubscription";
import { useRestaurantProfile } from "@live/hooks/useRestaurantData";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { plannedApi } from "@live/lib/api/planned";
import { portalTabsForRole } from "@live/lib/portalNavigation";
import { Button } from "@live/components/ui/button";

type DashboardTab =
  | "dispatch"
  | "catering"
  | "recipes"
  | "branches"
  | "marketing"
  | "overview"
  | "menu"
  | "orders"
  | "kitchen"
  | "qr"
  | "restaurant"
  | "location"
  | "delivery"
  | "partners"
  | "inventory"
  | "coupons"
  | "reviews"
  | "notifications"
  | "staff"
  | "payments"
  | "payment-history"
  | "refunds"
  | "receipts"
  | "reports"
  | "analytics"
  | "subscription"
  | "wallet";
const TAB_KEYS: DashboardTab[] = [
  "dispatch",
  "catering",
  "overview",
  "menu",
  "orders",
  "kitchen",
  "qr",
  "restaurant",
  "location",
  "delivery",
  "partners",
  "inventory",
  "coupons",
  "reviews",
  "notifications",
  "staff",
  "payments",
  "payment-history",
  "refunds",
  "receipts",
  "reports",
  "analytics",
  "subscription",
  "recipes",
  "branches",
  "marketing",
  "wallet",
];

const DashboardPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get("tab") as DashboardTab) || "overview";
  const [activeTab, setActiveTab] = useState<DashboardTab>(
    TAB_KEYS.includes(initialTab) ? initialTab : "overview",
  );

  // Sync ?tab= query param when it changes externally (e.g. arriving from PaymentSuccess)
  useEffect(() => {
    const t = searchParams.get("tab") as DashboardTab | null;
    if (t && TAB_KEYS.includes(t) && t !== activeTab) {
      setActiveTab(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const [pendingOrderCount, setPendingOrderCount] = useState(0);
  const staffIdentity = useQuery({
    queryKey: ["staff-me"],
    queryFn: plannedApi.staffMe,
    retry: false,
  });
  const roleTabs = portalTabsForRole(staffIdentity.data?.role);
  const staffRole = staffIdentity.data?.role?.toLowerCase();
  const { activeBranch, allBranches, lockedBranch, isMultiBranch, loading: branchesLoading } = useBranches();
  // Lists wait until we know who is signed in and which branch is in view, so nothing loads for the wrong branch.
  const scopeReady = !branchesLoading && !staffIdentity.isLoading;
  // The branch every list on this screen is limited to; null = all branches (owner only).
  const branchScope =
    lockedBranch?.id ??
    (isMultiBranch && BRANCH_TABS.includes(activeTab) && (!allBranches || SINGLE_BRANCH_TABS.includes(activeTab))
      ? (activeBranch?.id ?? null)
      : null);
  // Set before any list on this screen asks for data, and cleared when the dashboard is left.
  setBranchScope(branchScope);
  useLayoutEffect(() => {
    setBranchScope(branchScope);
    return () => setBranchScope(null);
  }, [branchScope]);
  const scopeClient = useQueryClient();
  const [seenScope, setSeenScope] = useState(branchScope);
  useEffect(() => {
    if (seenScope === branchScope) return;
    setSeenScope(branchScope);
    // Lists cached for another branch must not show under this one.
    const keep = ["branch-list", "staff-me", "restaurantProfile", "restaurant", "subscriptionStatus", "currentPlan", "planUsage"];
    const predicate = (q: { queryKey: readonly unknown[] }) => !keep.includes(String(q.queryKey[0]));
    // Cancel first: a request already on its way was made for the previous branch.
    void scopeClient.cancelQueries({ predicate }).then(() => scopeClient.resetQueries({ predicate }));
  }, [branchScope, seenScope, scopeClient]);

  // Staff land on a screen their role owns: riders and kitchen staff have their own apps.
  useEffect(() => {
    if (!staffRole || staffRole === "owner" || !roleTabs) return;
    if (roleTabs.length === 0 || (roleTabs.length === 1 && roleTabs[0] === "kitchen")) {
      navigate(homeForRole(staffRole), { replace: true });
      return;
    }
    if (!searchParams.get("tab") && !roleTabs.includes(activeTab)) {
      setActiveTab(roleTabs[0] as DashboardTab);
      setSearchParams({ tab: roleTabs[0]! });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staffRole]);
  const { data: restaurantProfile, isLoading: isLoadingProfile } = useRestaurantProfile();
  const { data: subscription, isLoading: isLoadingSubscription } = useSubscription();

  // Onboarding order: 1) Create restaurant, 2) Choose plan, 3) Done
  const hasRestaurant = !!restaurantProfile && !!restaurantProfile.id;
  const hasActiveSub = hasActiveSubscription(subscription);
  const needsRestaurantSetup = !isLoadingProfile && !hasRestaurant;
  const needsPlanSelection =
    !DEMO_FORCED && !isLoadingSubscription && hasRestaurant && !hasActiveSub;
  // Wait until BOTH queries have data (or finished loading) before deciding —
  // otherwise the freshly-activated free plan can flash as "needs plan" while
  // the subscription query is still refetching.
  const stillResolving = isLoadingProfile || (hasRestaurant && isLoadingSubscription);
  const onboardingStep: 0 | 1 | 2 = stillResolving
    ? 0
    : needsRestaurantSetup
      ? 1
      : needsPlanSelection
        ? 2
        : 0;

  // Self-healing: backend auto-activates the free plan on restaurant creation.
  // If we see a restaurant but no active sub, poll subscription a few times so
  // the "Choose a Plan" wizard doesn't get stuck on stale data.
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!hasRestaurant || hasActiveSub || isLoadingSubscription) return;
    let attempts = 0;
    const id = setInterval(() => {
      attempts += 1;
      queryClient.invalidateQueries({ queryKey: ["subscriptionStatus"] });
      if (attempts >= 5) clearInterval(id);
    }, 1500);
    return () => clearInterval(id);
  }, [hasRestaurant, hasActiveSub, isLoadingSubscription, queryClient]);

  // Restore auth from local storage or backend session on refresh
  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      const storedUser = getStoredUser();
      const token = getToken();

      if (storedUser && token) return;

      try {
        const res = await apiGetUser();
        if (cancelled) return;

        if (res.authenticated) {
          if (res.user) {
            const currentUser = getStoredUser();
            const currentKey = currentUser?.email || currentUser?.username || "";
            const nextKey = res.user.email || res.user.username || "";

            if (currentKey && nextKey && currentKey !== nextKey) {
              clearStoredSubscriptionStatus();
            }

            setStoredUser(res.user);
          }
          return;
        }

        if (!storedUser && !token) {
          navigate("/login", { replace: true });
        }
      } catch {
        if (!cancelled && !storedUser && !token) {
          navigate("/login", { replace: true });
        }
      }
    };

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  // Fetch pending order count on mount & poll
  useEffect(() => {
    let cancelled = false;
    const loadCount = async () => {
      try {
        const orders = await fetchOrders();
        if (!cancelled) {
          setPendingOrderCount(orders.filter((o) => o.status === "pending").length);
        }
      } catch {
        /* ignore */
      }
    };
    loadCount();
    const interval = setInterval(loadCount, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await apiLogout();
    } catch {
      /* ignore */
    }
    clearStoredSubscriptionStatus();
    clearToken();
    clearStoredUser();
    navigate("/login", { replace: true });
  };

  const storedUser = getStoredUser();
  const accountLabel = storedUser?.email || storedUser?.username || "Account";

  const [searchOpen, setSearchOpen] = useState(false);
  const sidebarItems = [
    {
      key: "overview" as const,
      icon: LayoutDashboard,
      label: t("dashboard.sidebar.overview", "Overview"),
    },
    { key: "menu" as const, icon: Utensils, label: "Menu management" },
    { key: "orders" as const, icon: ClipboardList, label: "Orders" },
    { key: "dispatch" as const, icon: Truck, label: "Delivery management" },
    { key: "catering" as const, icon: Users, label: "Catering enquiries" },
    {
      key: "kitchen" as const,
      icon: ChefHat,
      label: t("dashboard.sidebar.kitchen", "Kitchen (KDS)"),
    },
    { key: "qr" as const, icon: QrCode, label: "Tables & QR" },
    {
      key: "restaurant" as const,
      icon: Settings,
      label: t("dashboard.sidebar.restaurant", "Restaurant"),
    },
    { key: "location" as const, icon: MapPin, label: t("dashboard.sidebar.location", "Location") },
    { key: "delivery" as const, icon: Bike, label: "Delivery & pickup settings" },
    {
      key: "partners" as const,
      icon: Truck,
      label: t("dashboard.sidebar.partners", "Delivery Partners"),
    },
    {
      key: "inventory" as const,
      icon: Package,
      label: t("dashboard.sidebar.inventory", "Inventory"),
    },
    { key: "recipes" as const, icon: BookOpen, label: t("dashboard.sidebar.recipes", "Recipes") },
    { key: "branches" as const, icon: Store, label: t("dashboard.sidebar.branches", "Branches") },
    { key: "coupons" as const, icon: Ticket, label: t("dashboard.sidebar.coupons", "Coupons") },
    {
      key: "marketing" as const,
      icon: Megaphone,
      label: t("dashboard.sidebar.marketing", "Marketing"),
    },
    { key: "reviews" as const, icon: Star, label: t("dashboard.sidebar.reviews", "Reviews") },
    {
      key: "notifications" as const,
      icon: Bell,
      label: t("dashboard.sidebar.notifications", "Notifications"),
    },
    { key: "staff" as const, icon: Users, label: t("dashboard.sidebar.staff", "Staff") },
    { key: "wallet" as const, icon: Wallet, label: "Delivery Wallet" },
    {
      key: "payments" as const,
      icon: CreditCard,
      label: t("dashboard.sidebar.paymentSettings", "Payment Settings"),
    },
    {
      key: "payment-history" as const,
      icon: Wallet,
      label: t("dashboard.sidebar.paymentHistory", "Payment History"),
    },
    { key: "refunds" as const, icon: RefreshCcw, label: t("dashboard.sidebar.refunds", "Refunds") },
    {
      key: "receipts" as const,
      icon: ReceiptIcon,
      label: t("dashboard.sidebar.receipts", "Receipts"),
    },
    { key: "reports" as const, icon: FileDown, label: "Reports" },
    {
      key: "analytics" as const,
      icon: BarChart3,
      label: t("dashboard.sidebar.analytics", "Analytics"),
    },
    {
      key: "subscription" as const,
      icon: Crown,
      label: t("dashboard.sidebar.subscription", "Subscription"),
    },
  ];

  return (
    <>
      <SEO
        title="Restaurant portal — OrbitDine"
        description="Manage restaurant orders, kitchen, menus, delivery, inventory and business operations."
        canonical="/dashboard"
        noindex
      />
      <PortalShell
        items={sidebarItems.filter((i) => !roleTabs || roleTabs.includes(i.key))}
        active={activeTab}
        onSelect={(key) => {
          if (TAB_KEYS.includes(key as DashboardTab)) {
            setActiveTab(key as DashboardTab);
            setSearchParams({ tab: key });
          }
        }}
        restaurantName={restaurantProfile?.name || "Your restaurant"}
        accountLabel={accountLabel}
        pendingCount={pendingOrderCount}
        demo={String(restaurantProfile?.id) === "99100"}
        onSearch={() => setSearchOpen(true)}
        onLogout={handleLogout}
        branchPicker={
          onboardingStep === 0 && (lockedBranch || BRANCH_TABS.includes(activeTab)) ? (
            <BranchSelector allowAll={!SINGLE_BRANCH_TABS.includes(activeTab)} />
          ) : undefined
        }
      >
        {/* Show Restaurant Settings when navigated there during onboarding */}
        {roleTabs && !roleTabs.includes(activeTab) ? (
          <div className="space-y-3">
            <h1 className="text-xl font-semibold">This screen isn't part of your role</h1>
            <p className="text-sm text-muted-foreground">
              You are signed in as <span className="capitalize">{staffRole?.replace(/_/g, " ")}</span>
              {lockedBranch ? ` at ${lockedBranch.name}` : ""}. Ask the owner if you need access to this screen.
            </p>
            {roleTabs[0] && (
              <Button
                onClick={() => {
                  setActiveTab(roleTabs[0] as DashboardTab);
                  setSearchParams({ tab: roleTabs[0] });
                }}
              >
                Open my workspace
              </Button>
            )}
          </div>
        ) : onboardingStep > 0 && activeTab === "restaurant" ? (
          <RestaurantSettings onSavedFirstTime={() => setActiveTab("menu")} />
        ) : onboardingStep > 0 ? (
          <OnboardingWizard
            currentStep={onboardingStep as 1 | 2}
            onGoToRestaurant={() => setActiveTab("restaurant")}
          />
        ) : !scopeReady ? (
          <div className="py-16 text-center text-sm text-muted-foreground" role="status">Loading your workspace…</div>
        ) : TAB_FEATURES[activeTab] ? (
          <FeatureGate key={activeTab} feature={TAB_FEATURES[activeTab]}>
            {renderContent()}
          </FeatureGate>
        ) : (
          renderContent()
        )}
      </PortalShell>
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );

  function renderContent() {
    // Remount when the branch changes so every list reloads for the branch now in view.
    return (
      <div key={`branch-${branchScope ?? "all"}`}>
        {activeTab === "menu" && (
          <MenuManager
            onNavigateToRestaurant={() => setActiveTab("restaurant")}
            onFirstItemCreated={() => setActiveTab("qr")}
          />
        )}

        {activeTab === "orders" && <OrdersManager onPendingCountChange={setPendingOrderCount} />}
        {activeTab === "dispatch" && <DeliveryDispatch />}
        {activeTab === "wallet" && <DeliveryWallet role={staffIdentity.data?.role} />}
        {activeTab === "catering" && <CateringManager />}

        {activeTab === "qr" && <QRManager />}

        {activeTab === "restaurant" && (
          <RestaurantSettings onSavedFirstTime={() => setActiveTab("menu")} />
        )}

        {activeTab === "location" && <RestaurantLocationSettings />}

        {activeTab === "delivery" && <DeliveryZoneSettings />}

        {activeTab === "overview" && <DashboardWidgets />}
        {activeTab === "kitchen" && <KitchenBoard />}
        {activeTab === "partners" && <PartnerManager />}
        {activeTab === "inventory" && <InventoryManager />}
        {activeTab === "coupons" && <CouponsManager />}
        {activeTab === "reviews" && <ReviewsManager />}
        {activeTab === "notifications" && <NotificationsHub />}
        {activeTab === "staff" && <StaffManager />}
        {activeTab === "subscription" && <SubscriptionCenter />}

        {activeTab === "payments" && (
          <div className="space-y-6">
            <PaymentSettings />
            <BranchPayments />
            <PaymentIncentiveSettings />
          </div>
        )}
        {activeTab === "marketing" && <MarketingManager />}
        {activeTab === "recipes" && <RecipesManager />}
        {activeTab === "branches" && <BranchesManager />}
        {activeTab === "payment-history" && <PaymentHistory />}
        {activeTab === "refunds" && <RefundsPage />}
        {activeTab === "receipts" && <ReceiptsPage />}
        {activeTab === "reports" && <ReportsPage />}
        {activeTab === "analytics" && <BIDashboard />}
      </div>
    );
  }
};

export default DashboardPage;
