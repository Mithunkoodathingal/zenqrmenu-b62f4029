import { BranchesManager, RecipesManager, PaymentIncentiveSettings } from "@/components/dashboard/PlannedOwnerTools";
import { BookOpen, Store, Megaphone } from "lucide-react";
import MarketingManager from "@/components/marketing/MarketingManager";
import { BranchPayments } from "@/components/payments/BranchPayments";
import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import zenLogo from "@/assets/zen-logo.png";
import SEO from "@/components/SEO";
import ThemeToggle from "@/components/ThemeToggle";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import BIDashboard from "@/components/analytics/BIDashboard";
import {
  QrCode, Utensils, Settings, BarChart3, LogOut,
  ClipboardList, ChevronUp, Sparkles, Crown,
  ChevronLeft, ChevronRight, CreditCard, MapPin, Bike,
  Receipt as ReceiptIcon, RefreshCcw, FileDown, Wallet,
  ChefHat, Package, Ticket, Star, Bell, Users, LayoutDashboard, Search, Truck,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import MenuManager from "@/components/dashboard/MenuManager";
import OrdersManager from "@/components/dashboard/OrdersManager";
import QRManager from "@/components/dashboard/QRManager";
import RestaurantSettings from "@/components/dashboard/RestaurantSettings";
import RestaurantLocationSettings from "@/components/dashboard/RestaurantLocationSettings";
import DeliveryZoneSettings from "@/components/dashboard/DeliveryZoneSettings";
import PaymentSettings from "@/components/dashboard/PaymentSettings";
import PaymentHistory from "@/components/dashboard/PaymentHistory";
import RefundsPage from "@/components/dashboard/RefundsPage";
import ReceiptsPage from "@/components/dashboard/ReceiptsPage";
import ReportsPage from "@/components/dashboard/ReportsPage";
import OnboardingWizard from "@/components/dashboard/OnboardingWizard";
import DashboardWidgets from "@/components/dashboard/DashboardWidgets";
import KitchenBoard from "@/components/kitchen/KitchenBoard";
import PartnerManager from "@/components/delivery/PartnerManager";
import InventoryManager from "@/components/inventory/InventoryManager";
import CouponsManager from "@/components/coupons/CouponsManager";
import ReviewsManager from "@/components/reviews/ReviewsManager";
import NotificationsHub from "@/components/notifications/NotificationsHub";
import StaffManager from "@/components/staff/StaffManager";
import SubscriptionCenter from "@/components/subscription/SubscriptionCenter";
import { GlobalSearch } from "@/components/common/GlobalSearch";
import { BranchSelector } from "@/components/branches/BranchSelector";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getStoredUser, getToken, setStoredUser, clearStoredUser, clearToken } from "@/lib/auth";
import { apiGetUser, apiLogout } from "@/lib/api";
import { fetchOrders } from "@/lib/orderApi";
import { clearStoredSubscriptionStatus, hasActiveSubscription, hasActivePaidSubscription, useSubscription } from "@/hooks/useSubscription";
import { useRestaurantProfile } from "@/hooks/useRestaurantData";
import { useQueryClient } from "@tanstack/react-query";

const PlanBadge = () => {
  const { data: subscription } = useSubscription();
  const planName = subscription?.plan || "free";
  const isActive = hasActiveSubscription(subscription);
  const displayName = planName.charAt(0).toUpperCase() + planName.slice(1);

  return (
    <div className="px-4 py-3">
      <div className="flex items-center gap-2 mb-1">
        <Crown className="h-4 w-4 text-primary" />
        <span className="text-sm font-semibold text-foreground">{isActive ? `${displayName} Plan` : "Not Subscribed"}</span>
        {isActive && (
          <span className="ml-auto text-[10px] font-medium bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">Active</span>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {isActive ? `Your ${displayName} subscription is active` : "Choose a plan to unlock menu items, tables, and analytics."}
      </p>
    </div>
  );
};

type DashboardTab =
  | "recipes"
  | "branches"
  | "marketing"
  | "overview" | "menu" | "orders" | "kitchen" | "qr"
  | "restaurant" | "location" | "delivery" | "partners" | "inventory"
  | "coupons" | "reviews" | "notifications" | "staff"
  | "payments" | "payment-history" | "refunds" | "receipts" | "reports"
  | "analytics" | "subscription";
const TAB_KEYS: DashboardTab[] = [
  "overview", "menu", "orders", "kitchen", "qr",
  "restaurant", "location", "delivery", "partners", "inventory",
  "coupons", "reviews", "notifications", "staff",
  "payments", "payment-history", "refunds", "receipts", "reports",
  "analytics", "subscription", "recipes", "branches", "marketing",
];

const DashboardPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get("tab") as DashboardTab) || "menu";
  const [activeTab, setActiveTab] = useState<DashboardTab>(
    TAB_KEYS.includes(initialTab) ? initialTab : "menu"
  );

  // Sync ?tab= query param when it changes externally (e.g. arriving from PaymentSuccess)
  useEffect(() => {
    const t = searchParams.get("tab") as DashboardTab | null;
    if (t && TAB_KEYS.includes(t) && t !== activeTab) {
      setActiveTab(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Clear the query param after consuming it so navigation stays clean
  useEffect(() => {
    if (searchParams.get("tab")) {
      const next = new URLSearchParams(searchParams);
      next.delete("tab");
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [pendingOrderCount, setPendingOrderCount] = useState(0);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const { data: restaurantProfile, isLoading: isLoadingProfile } = useRestaurantProfile();
  const { data: subscription, isLoading: isLoadingSubscription } = useSubscription();

  // Onboarding order: 1) Create restaurant, 2) Choose plan, 3) Done
  const hasRestaurant = !!restaurantProfile && !!restaurantProfile.id;
  const hasActiveSub = hasActiveSubscription(subscription);
  const needsRestaurantSetup = !isLoadingProfile && !hasRestaurant;
  const needsPlanSelection = !isLoadingSubscription && hasRestaurant && !hasActiveSub;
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

  console.log("RESTAURANT", restaurantProfile);
  console.log("SUBSCRIPTION", subscription);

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
      } catch { /* ignore */ }
    };
    loadCount();
    const interval = setInterval(loadCount, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

  // Close account menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setShowAccountMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try { await apiLogout(); } catch { /* ignore */ }
    clearStoredSubscriptionStatus();
    clearToken();
    clearStoredUser();
    navigate("/login", { replace: true });
  };

  const storedUser = getStoredUser();
  const accountLabel = storedUser?.email || storedUser?.username || "Account";

  const [searchOpen, setSearchOpen] = useState(false);
  const sidebarItems = [
    { key: "overview" as const, icon: LayoutDashboard, label: t("dashboard.sidebar.overview", "Overview") },
    { key: "menu" as const, icon: Utensils, label: t("dashboard.sidebar.manageMenu", "Manage Menu") },
    { key: "orders" as const, icon: ClipboardList, label: t("dashboard.sidebar.viewOrders", "View Order") },
    { key: "kitchen" as const, icon: ChefHat, label: t("dashboard.sidebar.kitchen", "Kitchen (KDS)") },
    { key: "qr" as const, icon: QrCode, label: t("dashboard.sidebar.generateQR", "Generate QR") },
    { key: "restaurant" as const, icon: Settings, label: t("dashboard.sidebar.restaurant", "Restaurant") },
    { key: "location" as const, icon: MapPin, label: t("dashboard.sidebar.location", "Location") },
    { key: "delivery" as const, icon: Bike, label: t("dashboard.sidebar.delivery", "Delivery & Pickup"), comingSoon: true },
    { key: "partners" as const, icon: Truck, label: t("dashboard.sidebar.partners", "Delivery Partners") },
    { key: "inventory" as const, icon: Package, label: t("dashboard.sidebar.inventory", "Inventory") },
    { key: "recipes" as const, icon: BookOpen, label: t("dashboard.sidebar.recipes", "Recipes") },
    { key: "branches" as const, icon: Store, label: t("dashboard.sidebar.branches", "Branches") },
    { key: "coupons" as const, icon: Ticket, label: t("dashboard.sidebar.coupons", "Coupons") },
    { key: "marketing" as const, icon: Megaphone, label: t("dashboard.sidebar.marketing", "Marketing") },
    { key: "reviews" as const, icon: Star, label: t("dashboard.sidebar.reviews", "Reviews") },
    { key: "notifications" as const, icon: Bell, label: t("dashboard.sidebar.notifications", "Notifications") },
    { key: "staff" as const, icon: Users, label: t("dashboard.sidebar.staff", "Staff") },
    { key: "payments" as const, icon: CreditCard, label: t("dashboard.sidebar.paymentSettings", "Payment Settings") },
    { key: "payment-history" as const, icon: Wallet, label: t("dashboard.sidebar.paymentHistory", "Payment History") },
    { key: "refunds" as const, icon: RefreshCcw, label: t("dashboard.sidebar.refunds", "Refunds") },
    { key: "receipts" as const, icon: ReceiptIcon, label: t("dashboard.sidebar.receipts", "Receipts") },
    { key: "reports" as const, icon: FileDown, label: t("dashboard.sidebar.reports", "Reports"), comingSoon: true },
    { key: "analytics" as const, icon: BarChart3, label: t("dashboard.sidebar.analytics", "Analytics") },
    { key: "subscription" as const, icon: Crown, label: t("dashboard.sidebar.subscription", "Subscription") },
  ];


  return (
    <div className="min-h-screen flex">
      <SEO title="Dashboard — ZenQR Menu" description="Manage your restaurant menus, QR codes, orders, and analytics." canonical="/dashboard" noindex />
      {/* Sidebar — fixed */}
      <aside className="w-64 border-r bg-card hidden lg:flex flex-col fixed top-0 left-0 h-screen z-40">
        <div className="p-4 border-b flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary p-1.5 shrink-0">
              <img src={zenLogo} alt="Zen Menu" className="h-full w-full object-contain" />
            </div>
            <span className="text-xl font-bold font-heading text-gradient truncate">zen menu</span>
          </Link>
          <ThemeToggle size="icon" />
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto sidebar-scroll">
          {sidebarItems.map((item) => {
            const button = (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === item.key
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 text-left truncate">{item.label}</span>
                {item.key === "orders" && pendingOrderCount > 0 && (
                  <span className="ml-auto h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">{pendingOrderCount}</span>
                )}
              </button>
            );

            if (!item.comingSoon) return button;

            return (
              <Tooltip key={item.key} delayDuration={150}>
                <TooltipTrigger asChild>{button}</TooltipTrigger>
                <TooltipContent side="right" className="flex items-center gap-2">
                  <span>{item.label}</span>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-auto font-normal bg-primary/10 text-primary border-primary/20">
                    {t("dashboard.sidebar.comingSoon", "Coming Soon")}
                  </Badge>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>
        <div className="p-3 border-t relative" ref={accountMenuRef}>
          {/* Pop-up menu */}
          {showAccountMenu && (
            <div className="absolute bottom-full left-3 right-3 mb-2 bg-popover border rounded-lg shadow-lg animate-fade-in overflow-hidden">
              {/* Current Plan Display */}
              <PlanBadge />
              <div className="border-t" />
              <Link
                to="/pricing"
                onClick={() => setShowAccountMenu(false)}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-muted transition-colors"
              >
                <Sparkles className="h-4 w-4 text-primary" />
                <span>{hasActivePaidSubscription(subscription) ? t("dashboard.sidebar.upgradePlan", "Upgrade Plan") : t("dashboard.sidebar.subscribeNow", "Subscribe Now")}</span>
              </Link>
              <div className="border-t" />
              <button
                onClick={() => { setShowAccountMenu(false); handleLogout(); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-destructive hover:bg-muted transition-colors"
              >
                <LogOut className="h-4 w-4" />
                {t("dashboard.sidebar.logout", "Log Out")}
              </button>
            </div>
          )}
          <button
            onClick={() => setShowAccountMenu(!showAccountMenu)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-foreground ring-2 ring-primary">
              {(accountLabel[0] || "Z").toUpperCase()}
            </div>
            <span className="flex-1 text-left truncate">{accountLabel}</span>
            <ChevronUp className={`h-4 w-4 transition-transform shrink-0 ${showAccountMenu ? "rotate-180" : ""}`} />
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b">
        <div className="flex items-center justify-between p-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary p-1.5">
              <img src={zenLogo} alt="Zen Menu" className="h-full w-full object-contain" />
            </div>
            <span className="text-lg font-bold font-heading text-gradient">zen menu</span>
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle size="icon" />
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-muted transition-colors"
              title="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex items-center border-t">
          <button
            onClick={() => {
              const idx = sidebarItems.findIndex(i => i.key === activeTab);
              if (idx > 0) setActiveTab(sidebarItems[idx - 1].key);
            }}
            className="shrink-0 px-2 py-2.5 text-muted-foreground hover:text-primary transition-colors disabled:opacity-30"
            disabled={activeTab === sidebarItems[0].key}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex-1 flex justify-center">
            {sidebarItems.map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`flex items-center justify-center gap-1 px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === item.key ? "text-primary border-b-2 border-primary" : "text-muted-foreground"
                }`}
              >
                <item.icon className="h-3.5 w-3.5" />
                <span className="hidden xs:inline">{item.label}</span>
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              const idx = sidebarItems.findIndex(i => i.key === activeTab);
              if (idx < sidebarItems.length - 1) setActiveTab(sidebarItems[idx + 1].key);
            }}
            className="shrink-0 px-2 py-2.5 text-muted-foreground hover:text-primary transition-colors disabled:opacity-30"
            disabled={activeTab === sidebarItems[sidebarItems.length - 1].key}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main */}
      <main className="flex-1 lg:ml-64 lg:p-8 p-4 pt-28 lg:pt-8 overflow-auto">
        {/* Stock and recipes are per branch; the selector hides itself for single-branch restaurants. */}
        {onboardingStep === 0 && ["inventory", "recipes"].includes(activeTab) && <div className="mb-4 flex justify-end"><BranchSelector /></div>}
        {/* Show Restaurant Settings when navigated there during onboarding */}
        {onboardingStep > 0 && activeTab === "restaurant" ? (
          <RestaurantSettings onSavedFirstTime={() => setActiveTab("menu")} />
        ) : onboardingStep > 0 ? (
          <OnboardingWizard
            currentStep={onboardingStep as 1 | 2}
            onGoToRestaurant={() => setActiveTab("restaurant")}
          />
        ) : (
          <>
            {activeTab === "menu" && (
              <MenuManager
                onNavigateToRestaurant={() => setActiveTab("restaurant")}
                onFirstItemCreated={() => setActiveTab("qr")}
              />
            )}

            {activeTab === "orders" && <OrdersManager onPendingCountChange={setPendingOrderCount} />}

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

            {activeTab === "payments" && <div className="space-y-6"><PaymentSettings /><BranchPayments /><PaymentIncentiveSettings /></div>}
            {activeTab === "marketing" && <MarketingManager />}
            {activeTab === "recipes" && <RecipesManager />}
            {activeTab === "branches" && <BranchesManager />}
            {activeTab === "payment-history" && <PaymentHistory />}
            {activeTab === "refunds" && <RefundsPage />}
            {activeTab === "receipts" && <ReceiptsPage />}
            {activeTab === "reports" && <ReportsPage />}
            {activeTab === "analytics" && <BIDashboard />}
          </>
        )}
      </main>

      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
      {/* Floating global search trigger */}
      <button
        onClick={() => setSearchOpen(true)}
        aria-label="Global search"
        className="fixed bottom-4 right-4 z-40 h-11 w-11 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:opacity-90"
      >
        <Search className="h-5 w-5" />
      </button>
    </div>
  );
};

export default DashboardPage;
