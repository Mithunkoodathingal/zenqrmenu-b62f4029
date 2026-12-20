import { PriceTag } from "@live/components/menu/PriceTag";
import { toStage } from "@live/lib/orderStatus";
import { MenuOffers } from "@live/components/menu/MenuOffers";
import { useCart as useSharedCart } from "@live/context/CartContext";
import { ServiceSelector, type ServiceMode } from "@live/components/customer/ServiceSelector";
import { usePublicRestaurant } from "@live/hooks/usePublicRestaurant";
import { FulfillmentDialog } from "@live/components/customer/FulfillmentDialog";
import type { ScheduleChoice } from "@live/components/customer/ScheduledOrderPicker";
import { ServerPending } from "@live/components/common/ServerPending";
import { customerSession } from "@live/lib/api/planned";
import { canUseCustomerBenefits } from "@live/lib/customerRules";
import { AddonPicker, type MenuAddon } from "@live/components/menu/AddonPicker";
import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams, useParams, useNavigate } from "@live/router-compat";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Badge } from "@live/components/ui/badge";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { ShoppingCart, Plus, Minus, X, Send, Loader2, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, ChefHat, CheckCircle2, Clock, Utensils, PartyPopper, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { usePublicMenu } from "@live/hooks/useRestaurantData";
import { resolveImageUrl } from "@live/lib/restaurantApi";
import { createOrder, fetchPublicOrder, type Order } from "@live/lib/orderApi";
import { CouponBox, type AppliedCoupon } from "@live/components/menu/CouponBox";
import { PublicReviews } from "@live/components/menu/PublicReviews";
import { RestaurantProfileCard } from "@live/components/menu/RestaurantProfileCard";
import { toast } from "sonner";
import { useForceLightMode } from "@live/components/ThemeProvider";
import { translateMany } from "@live/lib/translateMenu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@live/components/ui/select";

// Languages a restaurant customer can pick from – independent of the website locale.
const MENU_LANGS: { code: string; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "ta", label: "தமிழ்" },
  { code: "ml", label: "മലയാളം" },
  { code: "te", label: "తెలుగు" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "bn", label: "বাংলা" },
  { code: "mr", label: "मराठी" },
  { code: "gu", label: "ગુજરાતી" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
  { code: "ur", label: "اردو" },
  { code: "ar", label: "العربية" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "pt", label: "Português" },
  { code: "zh", label: "中文" },
  { code: "ja", label: "日本語" },
  { code: "ko", label: "한국어" },
  { code: "ru", label: "Русский" },
];

const MENU_LANG_KEY = "zenqr_menu_lang_v1";


const ACTIVE_ORDER_KEY = (tableId: string) => `zenqr_active_order_${tableId}`;

const STATUS_STEPS = [
  { key: "pending", labelKey: "stReceived", descKey: "stReceivedD", icon: Clock },
  { key: "confirmed", labelKey: "stConfirmed", descKey: "stConfirmedD", icon: CheckCircle2 },
  { key: "preparing", labelKey: "stPreparing", descKey: "stPreparingD", icon: ChefHat },
  { key: "ready", labelKey: "stReady", descKey: "stReadyD", icon: Utensils },
  { key: "completed", labelKey: "stCompleted", descKey: "stCompletedD", icon: PartyPopper },
] as const;

function getStatusStepIndex(status: string): number {
  switch (status) {
    case "pending":
      return 0;
    case "confirmed":
      return 1;
    case "preparing":
      return 2;
    case "ready":
      return 3;
    case "completed":
      return 4;
    case "cancelled":
      return -1;
    default:
      return 0;
  }
}

/** Shared status mapping, folded into the table menu's five steps. */
function dineStatus(status?: string | null, kitchen?: string | null): Order["status"] {
  const st = toStage(status, kitchen);
  return st === "picked_up" || st === "out_for_delivery" || st === "delivered" ? "completed" : st;
}

function normalizeClientOrder(order: Order): Order {
  return {
    ...order,
    id: Number(order.id),
    table: Number(order.table ?? 0),
    table_number: String(order.table_number ?? order.table ?? ""),
    total_price: Number(order.total_price ?? 0),
    status: dineStatus(order.status, (order as Order & { kitchen_status?: string }).kitchen_status),
    items: Array.isArray(order.items) ? order.items : [],
  };
}

function mergeOrderUpdate(currentOrder: Order, incomingOrder: Order): Order {
  const normalizedCurrent = normalizeClientOrder(currentOrder);
  const normalizedIncoming = normalizeClientOrder(incomingOrder);

  return {
    ...normalizedCurrent,
    ...normalizedIncoming,
    id: normalizedIncoming.id || normalizedCurrent.id,
    items: normalizedIncoming.items.length > 0 ? normalizedIncoming.items : normalizedCurrent.items,
    customer_name: normalizedIncoming.customer_name ?? normalizedCurrent.customer_name,
    customer_phone: normalizedIncoming.customer_phone ?? normalizedCurrent.customer_phone,
    table_number: normalizedIncoming.table_number || normalizedCurrent.table_number,
    total_price: normalizedIncoming.total_price > 0 ? normalizedIncoming.total_price : normalizedCurrent.total_price,
  };
}

type CartItem = {
  /** Unique per item + add-on combination. */
  key: string;
  id: number;
  name: string;
  /** Unit price including selected add-ons. */
  price: number;
  quantity: number;
  addons: MenuAddon[];
};

const lineKey = (id: number, addons: MenuAddon[]) =>
  `${id}:${addons.map((a) => a.id).sort((x, y) => x - y).join(",")}`;

const MenuViewPage = () => {
  const { t } = useTranslation();
  const { tableId: routeTableId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sharedCart = useSharedCart();
  const serviceParam = searchParams.get("service");
  const [service, setService] = useState<ServiceMode | "dinein">(serviceParam === "pickup" || serviceParam === "delivery" || serviceParam === "catering" ? serviceParam : "dinein");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [schedule, setSchedule] = useState<ScheduleChoice>(() => searchParams.get("date") && searchParams.get("time") ? { mode: "later", date: searchParams.get("date") ?? "", time: searchParams.get("time") ?? "" } : { mode: "asap" });
  const tableId = routeTableId || searchParams.get("table") || "";

  const [activeCategory, setActiveCategory] = useState<number | "all">("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [selectedImage, setSelectedImage] = useState<{ url: string; name: string } | null>(null);
  const catScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Force light theme on the public menu only (do not affect the rest of the site)
  useForceLightMode();

  // Independent menu language (does not change the website i18n)
  const [menuLang, setMenuLang] = useState<string>(() => {
    try { return localStorage.getItem(MENU_LANG_KEY) || "en"; } catch { return "en"; }
  });
  useEffect(() => {
    try { localStorage.setItem(MENU_LANG_KEY, menuLang); } catch { /* ignore */ }
  }, [menuLang]);
  const [trMap, setTrMap] = useState<Record<string, string>>({});
  const tx = useCallback((s?: string | null) => {
    if (!s) return s || "";
    if (menuLang === "en") return s;
    return trMap[s.trim()] || s;
  }, [trMap, menuLang]);

  const checkScroll = useCallback(() => {
    const el = catScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 2);
  }, []);

  useEffect(() => {
    const timers = [
      setTimeout(checkScroll, 100),
      setTimeout(checkScroll, 500),
      setTimeout(checkScroll, 1500),
    ];
    window.addEventListener("resize", checkScroll);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  const scrollCats = (dir: "left" | "right") => {
    catScrollRef.current?.scrollBy({ left: dir === "left" ? -150 : 150, behavior: "smooth" });
    setTimeout(checkScroll, 350);
  };

  const toggleDesc = (id: number) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const { data: menuData, isLoading, isError, error } = usePublicMenu(tableId || null);
  const publicRestaurant = usePublicRestaurant(menuData?.restaurant.id ?? 0);

  // Build the set of strings to translate for the current menu data
  const translatableStrings = useMemo(() => {
    if (!menuData) return [] as string[];
    const out: string[] = [];
    for (const c of menuData.categories || []) if (c?.name) out.push(c.name);
    for (const it of menuData.items || []) {
      if (it?.name) out.push(it.name);
      if (it?.description) out.push(it.description);
    }
    return out;
  }, [menuData]);

  useEffect(() => {
    let cancelled = false;
    if (menuLang === "en" || translatableStrings.length === 0) {
      setTrMap({});
      return;
    }
    translateMany(translatableStrings, menuLang, "en")
      .then((map) => { if (!cancelled) setTrMap(map); })
      .catch(() => { /* keep originals */ });
    return () => { cancelled = true; };
  }, [menuLang, translatableStrings]);

  const [addonItem, setAddonItem] = useState<{ id: number; name: string; price: number; addons?: MenuAddon[] } | null>(null);

  const addLine = (item: { id: number; name: string; price: number }, addons: MenuAddon[]) => {
    const key = lineKey(item.id, addons);
    const unit = item.price + addons.reduce((s, a) => s + a.price, 0);
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) return prev.map((c) => c.key === key ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { key, id: item.id, name: item.name, price: unit, quantity: 1, addons }];
    });
  };

  const addToCart = (item: { id: number; name: string; price: number; addons?: MenuAddon[] }) => {
    if (item.addons && item.addons.length > 0) { setAddonItem(item); return; }
    addLine(item, []);
  };

  const updateLine = (key: string, delta: number) => {
    setCart((prev) =>
      prev.map((c) => c.key === key ? { ...c, quantity: Math.max(0, c.quantity + delta) } : c).filter((c) => c.quantity > 0)
    );
  };

  /** Menu-card +/- : for items with add-ons, "+" opens the picker and "-" removes from the latest line. */
  const updateQuantity = (id: number, delta: number) => {
    const lines = cart.filter((c) => c.id === id);
    if (delta > 0) {
      const item = menuData?.items.find((i) => i.id === id);
      if (item?.addons?.length) { setAddonItem(item); return; }
      if (lines[0]) updateLine(lines[0].key, 1);
      return;
    }
    const last = lines[lines.length - 1];
    if (last) updateLine(last.key, -1);
  };

  const getItemQty = (id: number) => cart.filter((c) => c.id === id).reduce((s, c) => s + c.quantity, 0);
  const totalItems = cart.reduce((s, c) => s + c.quantity, 0);
  const totalPrice = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [lastOrderId, setLastOrderId] = useState<number | undefined>(undefined);
  const payableTotal = Math.max(0, totalPrice - (appliedCoupon?.discount ?? 0));

  // ─── Restore active orders from localStorage on mount ───
  useEffect(() => {
    if (!tableId) return;
    try {
      const raw = localStorage.getItem(ACTIVE_ORDER_KEY(tableId));
      if (!raw) return;
      const saved = JSON.parse(raw);
      const restoredOrders = Array.isArray(saved) ? saved : [saved];
      const normalizedOrders = restoredOrders
        .filter((order: Order | null | undefined) => order && Number.isFinite(Number(order.id)))
        .map((order: Order) => normalizeClientOrder(order));

      if (normalizedOrders.length > 0) {
        setActiveOrders(normalizedOrders);
      }
    } catch {
      /* ignore */
    }
  }, [tableId]);

  // ─── Persist whenever activeOrders changes ───
  useEffect(() => {
    if (!tableId) return;
    try {
      if (activeOrders.length === 0) {
        localStorage.removeItem(ACTIVE_ORDER_KEY(tableId));
      } else {
        localStorage.setItem(ACTIVE_ORDER_KEY(tableId), JSON.stringify(activeOrders));
      }
    } catch { /* ignore */ }
  }, [activeOrders, tableId]);

  // ─── Poll status for any in-flight orders (every 4s) ───
  // Depend on a stable comma-joined list of in-flight IDs so the interval
  // is not torn down & recreated on every state update.
  const inFlightIdsKey = activeOrders
    .filter((o) => o.status !== "completed" && o.status !== "cancelled")
    .map((o) => o.id)
    .sort((a, b) => a - b)
    .join(",");

  useEffect(() => {
    if (!tableId || !inFlightIdsKey) return;
    const ids = inFlightIdsKey.split(",").map((id) => Number(id)).filter(Number.isFinite);
    if (ids.length === 0) return;

    let cancelled = false;

    const poll = async () => {
      try {
        const updates = await Promise.all(ids.map((id) => fetchPublicOrder(id)));
        if (cancelled) return;
        console.log("[MenuView] poll updates:", updates.map((u) => u && { id: u.id, status: u.status }));
        const updatesById = new Map(
          updates
            .filter((update): update is Order => Boolean(update?.id))
            .map((update) => [Number(update.id), normalizeClientOrder(update)])
        );

        setActiveOrders((prev) => {
          let hasChanged = false;

          const nextOrders = prev.map((order) => {
            const currentOrder = normalizeClientOrder(order);
            const match = updatesById.get(Number(currentOrder.id));
            if (!match) return currentOrder;

            const nextOrder = mergeOrderUpdate(currentOrder, match);
            const orderChanged =
              nextOrder.status !== currentOrder.status ||
              nextOrder.total_price !== currentOrder.total_price ||
              nextOrder.table !== currentOrder.table ||
              nextOrder.table_number !== currentOrder.table_number ||
              nextOrder.customer_name !== currentOrder.customer_name ||
              nextOrder.customer_phone !== currentOrder.customer_phone ||
              nextOrder.items.length !== currentOrder.items.length;

            if (orderChanged) {
              hasChanged = true;
              console.log(`[MenuView] order #${currentOrder.id} status: ${currentOrder.status} -> ${nextOrder.status}`);
              return nextOrder;
            }

            return currentOrder;
          });

          return hasChanged ? [...nextOrders] : prev;
        });
      } catch (err) {
        console.warn("[MenuView] poll failed:", err);
      }
    };

    // Fire immediately, then every 4s while the page is visible; catch up as soon as it's shown again.
    poll();
    const interval = setInterval(() => { if (document.visibilityState === "visible") poll(); }, 4000);
    const onVisible = () => { if (document.visibilityState === "visible") poll(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);

    return () => {
      cancelled = true;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
    };
  }, [tableId, inFlightIdsKey]);

  const dismissOrder = (orderId: number) => {
    setActiveOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  const placeOrder = async () => {
    if (cart.length === 0) return;

    if (service === "catering") return;
    if (service !== "dinein") {
      sharedCart.setRestaurant(Number(menuData.restaurant.id), menuData.restaurant.name);
      sharedCart.clear();
      sharedCart.setMode(service);
      cart.forEach((c) => sharedCart.addItem({ id: c.id, name: c.name, price: c.price - c.addons.reduce((n, a) => n + a.price, 0), quantity: c.quantity, variantId: c.key, addons: c.addons.map((a) => ({ ...a, id: String(a.id) })) }));
      const params = new URLSearchParams({ restaurant: String(menuData.restaurant.id) });
      if (schedule.mode === "later") { params.set("date", schedule.date); params.set("time", schedule.time); }
      navigate(`/${service}?${params}`);
      return;
    }
    setIsPlacing(true);
    try {
      const newOrder = await createOrder({
        restaurant: menuData.restaurant.id,
        table: Number(tableId),
        customer_name: customerName.trim() || undefined,
        customer_phone: customerPhone.trim() || undefined,
        items: cart.map((c) => ({
          food_item_id: c.id,
          quantity: c.quantity,
          selected_addons_ids: c.addons.map((a) => a.id),
        })),
        // Backend order create does not accept a coupon yet; DRF ignores unknown
        // keys, so this is forward-compatible and never changes the stored total.
        ...(appliedCoupon && canUseCustomerBenefits(customerSession.get()) ? { coupon_code: appliedCoupon.code } : {}),
      } as Parameters<typeof createOrder>[0]);
      setOrderPlaced(true);
      if (newOrder) {
        setActiveOrders((prev) => [...prev, normalizeClientOrder(newOrder)]);
        setLastOrderId(Number(newOrder.id));
      }
      setTimeout(() => {
        setCart([]);
        setShowCart(false);
        setOrderPlaced(false);
        setCustomerName("");
        setCustomerPhone("");
        setAppliedCoupon(null);
      }, 2000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to place order. Please try again.");
    } finally {
      setIsPlacing(false);
    }
  };

  if (!tableId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="p-8 text-center max-w-sm">
          <h2 className="text-lg font-bold mb-2">{t("pages.menuView.invalidLink")}</h2>
          <p className="text-sm text-muted-foreground">{t("pages.menuView.invalidLinkBody")}</p>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !menuData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="p-8 text-center max-w-sm">
          <h2 className="text-lg font-bold mb-2">{t("pages.menuView.menuNotFound")}</h2>
          <p className="text-sm text-muted-foreground">
            {error instanceof Error ? error.message : t("pages.menuView.menuLoadFail")}
          </p>
          <p className="text-xs text-muted-foreground mt-3">{t("pages.menuView.tableId")}: {tableId}</p>
        </Card>
      </div>
    );
  }

  const { restaurant, categories, items } = menuData;
  const tableLabel = menuData.table_number || tableId;
  const availableItems = items.filter((item) => item.is_available);
  const filteredItems = activeCategory === "all" ? availableItems : availableItems.filter((item) => item.category === activeCategory);

  return (
    <div className="min-h-screen bg-background">
      <AddonPicker
        open={!!addonItem}
        item={addonItem}
        onClose={() => setAddonItem(null)}
        onConfirm={(addons) => { if (addonItem) addLine(addonItem, addons); setAddonItem(null); }}
      />
      {service !== "dinein" && <div className="max-w-lg mx-auto px-4 py-4 space-y-3"><ServiceSelector value={service} catering onChange={(v) => { setService(v); setDetailsOpen(v !== "catering"); }} />{service === "catering" ? <Button className="w-full" onClick={() => navigate(`/catering/${menuData.restaurant.id}`)}>Open catering packages</Button> : <Button variant="outline" className="w-full" onClick={() => setDetailsOpen(true)}>{schedule.mode === "asap" ? "Select date and time" : `${schedule.date} · ${schedule.time}`}</Button>}</div>}
      {detailsOpen && service !== "dinein" && service !== "catering" && <FulfillmentDialog open mode={service} hours={publicRestaurant.data?.working_hours} onClose={() => setDetailsOpen(false)} onConfirm={(v) => { setSchedule(v); setDetailsOpen(false); }} />}
      {/* Cover Photo with overlapping logo */}
      <div className="relative">
        {restaurant.cover_image ? (
          <div className="w-full h-44 sm:h-56 overflow-hidden">
            <img
              src={resolveImageUrl(restaurant.cover_image)}
              alt={`${restaurant.name} cover`}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-full h-44 sm:h-56 bg-muted" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background/70 via-background/25 to-transparent" />
        <div className="absolute bottom-4 left-4 sm:bottom-5 sm:left-5">
          {resolveImageUrl(restaurant.logo) ? (
            <img
              key={resolveImageUrl(restaurant.logo)}
              src={resolveImageUrl(restaurant.logo)}
              alt={restaurant.name}
              className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover ring-1 ring-background/70 bg-card p-1 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.25)]"
              onError={(e) => {
                const failedUrl = resolveImageUrl(restaurant.logo);
                console.error("Logo failed:", failedUrl);
                e.currentTarget.src = "/placeholder-logo.svg";
              }}
            />
          ) : (
            <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-bold text-2xl sm:text-3xl ring-1 ring-background/70 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.25)]">
              {restaurant.name.charAt(0)}
            </div>
          )}
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b shadow-sm">
        <div className="max-w-lg mx-auto px-4 pt-14 pb-3 sm:pt-16">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-lg font-bold font-heading truncate">{tx(restaurant.name)}</h1>
              <p className="text-xs text-muted-foreground -mt-0.5 line-clamp-1">
                {tx(restaurant.address?.split(",")[0]?.trim()) || `${t("pages.menuView.table")} ${tableLabel}`}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Select value={menuLang} onValueChange={setMenuLang}>
                <SelectTrigger
                  className="h-8 w-[44px] sm:w-auto gap-1 px-2 text-xs"
                  aria-label="Menu language"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    <SelectValue />
                  </span>
                </SelectTrigger>
                <SelectContent align="end" className="max-h-72">
                  {MENU_LANGS.map((l) => (
                    <SelectItem key={l.code} value={l.code} className="text-sm">
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Badge variant="outline" className="text-xs font-medium">
                {t("pages.menuView.table")} {tableLabel}
              </Badge>
            </div>
          </div>
        </div>

        {/* Category Tabs with Arrow Navigation */}
        <div className="max-w-lg mx-auto px-1 pb-2 relative flex items-center">
          {canScrollLeft && (
            <button
              onClick={() => scrollCats("left")}
              className="shrink-0 p-1.5 rounded-full bg-card border border-border shadow-sm text-primary hover:bg-primary hover:text-primary-foreground transition-colors z-10"
              aria-label="Scroll categories left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          <div
            ref={catScrollRef}
            onScroll={checkScroll}
            onLoad={checkScroll}
            className="flex gap-2 overflow-x-auto scrollbar-hide px-2 flex-1"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <button
              onClick={() => setActiveCategory("all")}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                activeCategory === "all"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {t("pages.menuView.all")}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {tx(cat.name)}
              </button>
            ))}
          </div>
          {canScrollRight && (
            <button
              onClick={() => scrollCats("right")}
              className="shrink-0 p-1.5 rounded-full bg-card border border-border shadow-sm text-primary hover:bg-primary hover:text-primary-foreground transition-colors z-10"
              aria-label="Scroll categories right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* Kitchen Status Banners — one per active order */}
      {activeOrders.length > 0 && (
        <div className="max-w-lg mx-auto px-4 pt-4 space-y-3">
          {activeOrders.map((order) => (
            <Card key={order.id} className="p-4 border-primary/30 bg-gradient-to-br from-primary/5 to-transparent shadow-card">
              {order.status === "completed" ? (
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <PartyPopper className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{t("pages.menuView.orderHash")}{order.id} {t("pages.menuView.completedTitle")}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {t("pages.menuView.completedSub")}
                    </p>
                    <Button size="sm" className="mt-3 mr-2 h-8 text-xs" onClick={() => window.dispatchEvent(new Event("open-review-form"))}>
                      Rate your meal
                    </Button>
                    <Button size="sm" variant="outline" className="mt-3 h-8 text-xs" onClick={() => dismissOrder(order.id)}>
                      {t("pages.menuView.dismiss")}
                    </Button>
                  </div>
                </div>
              ) : order.status === "cancelled" ? (
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                    <X className="h-5 w-5 text-destructive" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{t("pages.menuView.orderHash")}{order.id} {t("pages.menuView.cancelledTitle")}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{t("pages.menuView.cancelledSub")}</p>
                    <Button size="sm" variant="outline" className="mt-3 h-8 text-xs" onClick={() => dismissOrder(order.id)}>
                      {t("pages.menuView.dismiss")}
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">{t("pages.menuView.kitchenStatus")}</p>
                      <h3 className="font-bold text-sm">{t("pages.menuView.orderHash")}{order.id}</h3>
                    </div>
                    <Badge variant="secondary" className="text-[10px] capitalize">
                      {(() => {
                        const step = STATUS_STEPS[Math.max(0, getStatusStepIndex(order.status))];
                        return step ? t(`pages.menuView.${step.labelKey}`) : order.status;
                      })()}
                    </Badge>
                  </div>
                  <div className="flex items-start justify-between">
                    {STATUS_STEPS.slice(0, 4).map((step, idx) => {
                      const currentIdx = getStatusStepIndex(order.status);
                      const isDone = idx < currentIdx;
                      const isCurrent = idx === currentIdx;
                      const Icon = step.icon;
                      return (
                        <div key={step.key} className="flex flex-col items-center flex-1 relative">
                          {idx > 0 && (
                            <div
                              className={`absolute right-1/2 top-3 h-0.5 w-full ${
                                isDone || isCurrent ? "bg-primary" : "bg-muted"
                              }`}
                            />
                          )}
                          <div
                            className={`relative h-6 w-6 rounded-full flex items-center justify-center z-10 transition-colors ${
                              isDone
                                ? "bg-primary text-primary-foreground"
                                : isCurrent
                                ? "bg-primary text-primary-foreground ring-4 ring-primary/20 animate-pulse"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            <Icon className="h-3 w-3" />
                          </div>
                          <span
                            className={`text-[9px] mt-1.5 text-center leading-tight px-0.5 ${
                              isCurrent ? "text-foreground font-semibold" : "text-muted-foreground"
                            }`}
                          >
                            {t(`pages.menuView.${step.labelKey}`)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground mt-3 text-center">
                    {(() => {
                      const step = STATUS_STEPS[Math.max(0, getStatusStepIndex(order.status))];
                      return step ? t(`pages.menuView.${step.descKey}`) : "";
                    })()}
                  </p>
                </>
              )}
            </Card>
          ))}
          <p className="text-[11px] text-center text-muted-foreground">
            {t("pages.menuView.wantMore")}
          </p>
        </div>
      )}

      {/* Menu Items */}
      <RestaurantProfileCard
        restaurantId={restaurant.id}
        name={restaurant.name}
        address={restaurant.address}
        phone={restaurant.phone}
        email={restaurant.email}
        cuisines={restaurant.cuisines}
        googleBusinessUrl={restaurant.google_business_url}
      />
      <MenuOffers restaurantId={restaurant.id} />

      <main className="max-w-lg mx-auto px-4 py-4 pb-24">
        <div className="space-y-3">
          {filteredItems.length === 0 && (
            <p className="text-center text-muted-foreground py-8 text-sm">{t("pages.menuView.noItems")}</p>
          )}
          {filteredItems.map((item) => {
            const qty = getItemQty(item.id);
            const imgUrl = resolveImageUrl(item.image);
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="p-4 shadow-card">
                  <div className="flex justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {(() => {
                          const isVeg = item.is_veg !== false;
                          return (
                            <span className={`h-3.5 w-3.5 rounded-sm border-2 flex items-center justify-center ${isVeg ? 'border-green-600' : 'border-red-600'}`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                            </span>
                          );
                        })()}
                        <h3 className="font-semibold text-sm">{tx(item.name)}</h3>
                      </div>
                      {item.description && (
                        <div className="flex items-start gap-1 mb-2">
                          <p className={`text-xs text-muted-foreground leading-relaxed ${expandedItems.has(item.id) ? "" : "line-clamp-1"}`}>
                            {tx(item.description)}
                          </p>
                          {item.description.length > 50 && (
                            <button
                              onClick={() => toggleDesc(item.id)}
                              className="shrink-0 mt-0.5 text-primary hover:text-primary/80 transition-colors"
                              aria-label={expandedItems.has(item.id) ? t("pages.menuView.dismiss") : t("pages.menuView.add")}
                            >
                              {expandedItems.has(item.id) ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                            </button>
                          )}
                        </div>
                      )}
                      <PriceTag price={item.price} originalPrice={item.original_price} />
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      {imgUrl && (
                        <button
                          onClick={() => setSelectedImage({ url: imgUrl, name: item.name })}
                          className="w-20 h-20 rounded-lg overflow-hidden ring-0 focus:outline-none focus:ring-2 focus:ring-primary/60 transition-transform hover:scale-105 active:scale-95"
                          aria-label={`View ${item.name} image`}
                        >
                          <img src={imgUrl} alt={item.name} className="w-full h-full object-cover" />
                        </button>
                      )}
                      {qty === 0 ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold px-5"
                          onClick={() => addToCart(item)}
                        >
                          {t("pages.menuView.add")}
                        </Button>
                      ) : (
                        <div className="flex items-center gap-2 bg-primary rounded-lg px-1">
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-primary-foreground hover:bg-primary/80" onClick={() => updateQuantity(item.id, -1)}>
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <span className="text-sm font-bold text-primary-foreground w-4 text-center">{qty}</span>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-primary-foreground hover:bg-primary/80" onClick={() => updateQuantity(item.id, 1)}>
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </main>

      <PublicReviews restaurantId={restaurant.id} lastOrderId={lastOrderId} branchId={menuData.branch_id} branchName={menuData.branch_name} />

      {/* Cart Bar */}
      {totalItems > 0 && !showCart && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4"
        >
          <div className="max-w-lg mx-auto">
            <Button variant="hero" className="w-full py-6 text-base shadow-xl" onClick={() => setShowCart(true)}>
              <ShoppingCart className="h-5 w-5 mr-2" />
              {totalItems} {totalItems > 1 ? t("pages.menuView.itemsOther") : t("pages.menuView.itemsOne")} · ₹{totalPrice}
              <span className="ml-auto text-sm opacity-80">{t("pages.menuView.viewCart")}</span>
            </Button>
          </div>
        </motion.div>
      )}

      {/* Cart Drawer */}
      <AnimatePresence>
        {showCart && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black z-50" onClick={() => setShowCart(false)} />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-2xl max-h-[80vh] overflow-auto"
            >
              <div className="max-w-lg mx-auto p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold font-heading">{t("pages.menuView.yourOrder")}</h2>
                  <Button size="icon" variant="ghost" onClick={() => setShowCart(false)}><X className="h-5 w-5" /></Button>
                </div>
                {orderPlaced ? (
                  <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-8">
                    <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                      <Send className="h-8 w-8 text-green-600" />
                    </div>
                    <h3 className="text-xl font-bold mb-1">{t("pages.menuView.orderPlaced")}</h3>
                    <p className="text-muted-foreground text-sm">{t("pages.menuView.orderPlacedSub")}</p>
                  </motion.div>
                ) : (
                  <>
                    <div className="space-y-3 mb-4">
                      {cart.map((item) => (
                        <div key={item.key} className="flex items-center justify-between py-2 border-b last:border-0">
                          <div>
                            <p className="font-medium text-sm">{tx(item.name)}</p>
                            {item.addons.length > 0 && (
                              <p className="text-xs text-muted-foreground">+ {item.addons.map((a) => a.name).join(", ")}</p>
                            )}
                            <p className="text-xs text-muted-foreground">₹{item.price} {t("pages.menuView.each")}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 bg-muted rounded-lg px-1">
                              <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => updateLine(item.key, -1)}><Minus className="h-3 w-3" /></Button>
                              <span className="text-sm font-semibold w-4 text-center">{item.quantity}</span>
                              <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => updateLine(item.key, 1)}><Plus className="h-3 w-3" /></Button>
                            </div>
                            <span className="font-semibold text-sm w-14 text-right">₹{item.price * item.quantity}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Customer Details (optional) */}
                    <div className="space-y-3 mb-4 p-3 bg-muted/50 rounded-lg">
                      <p className="text-xs text-muted-foreground font-medium">{t("pages.menuView.optionalDetails")}</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label htmlFor="customer-name" className="text-xs">{t("pages.menuView.name")}</Label>
                          <Input
                            id="customer-name"
                            placeholder={t("pages.menuView.yourName")}
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="h-8 text-sm"
                          />
                        </div>
                        <div>
                          <Label htmlFor="customer-phone" className="text-xs">{t("pages.menuView.phone")}</Label>
                          <Input
                            id="customer-phone"
                            placeholder={t("pages.menuView.phoneNumber")}
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    <CouponBox
                      restaurantId={restaurant.id}
                      orderAmount={totalPrice}
                      orderType="dinein"
                      customerPhone={customerPhone}
                      applied={appliedCoupon}
                      onChange={setAppliedCoupon}
                    />
                    {appliedCoupon && (
                      <div className="space-y-1 border-t pt-3 text-sm">
                        <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>₹{totalPrice}</span></div>
                        <div className="flex justify-between text-primary"><span>Discount ({appliedCoupon.code})</span><span>−₹{appliedCoupon.discount.toFixed(2)}</span></div>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-3 border-t font-bold">
                      <span>{t("pages.menuView.total")}</span>
                      <span>₹{appliedCoupon ? payableTotal.toFixed(2) : totalPrice}</span>
                    </div>
                    {appliedCoupon && (
                      <p className="text-[11px] text-muted-foreground -mt-2 mb-1">Final amount is confirmed by the restaurant.</p>
                    )}
                    <Button
                      variant="hero"
                      className="w-full py-6 text-base mt-2"
                      onClick={placeOrder}
                      disabled={isPlacing || service === "catering"}
                    >
                      {isPlacing ? (
                        <><Loader2 className="h-5 w-5 mr-2 animate-spin" /> {t("pages.menuView.placing")}</>
                      ) : (
                        <><Send className="h-5 w-5 mr-2" /> {service === "dinein" ? t("pages.menuView.placeOrder") : "Continue to review order"}</>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Image Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"
              aria-label="Close image preview"
            >
              <X className="h-6 w-6" />
            </motion.button>
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="relative max-w-lg w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 bg-card">
                <img
                  src={selectedImage.url}
                  alt={selectedImage.name}
                  className="w-full aspect-square object-cover sm:aspect-[4/3]"
                />
                <div className="px-5 py-4 bg-card">
                  <h3 className="font-heading font-bold text-lg text-foreground text-center">
                    {selectedImage.name}
                  </h3>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MenuViewPage;
