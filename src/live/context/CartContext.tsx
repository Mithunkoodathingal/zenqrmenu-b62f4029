// Cart context — persistent, restaurant-scoped, works across Dine-in / Pickup /
// Delivery. UI reads only through the useCart() hook so future backend cart
// sync (Redis/session) can drop in without touching components.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { computeTotals } from "@live/lib/totals";

export type OrderMode = "dinein" | "pickup" | "delivery";

export interface CartItem {
  id: string | number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  notes?: string;
  variantId?: string;
  variantLabel?: string;
  addons?: { id: string; name: string; price: number }[];
  bestseller?: boolean;
  isVeg?: boolean;
}

export interface CartCharges {
  packing?: number;
  delivery?: number;
  tip?: number;
  discount?: number;
  taxPercent?: number; // e.g. 5
  couponCode?: string;
  couponDiscount?: number;
}

interface CartState {
  fulfillment?: { schedule?: import("@live/components/customer/ScheduledOrderPicker").ScheduleChoice; address?: import("@live/lib/api/planned").CustomerAddress | null; instructions?: string; utensils?: boolean };
  restaurantId: number | null;
  restaurantName?: string;
  mode: OrderMode;
  tableId?: string | number | null;
  items: CartItem[];
  charges: CartCharges;
}

const EMPTY: CartState = { restaurantId: null, mode: "dinein", items: [], charges: {} };
const KEY = "zenqr_cart_v1";

function load(): CartState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    return { ...EMPTY, ...JSON.parse(raw) };
  } catch { return { ...EMPTY }; }
}

interface CartCtxValue extends CartState {
  setFulfillment: (v: NonNullable<CartState["fulfillment"]>) => void;
  addItem: (item: CartItem) => void;
  updateQty: (id: string | number, variantId: string | undefined, qty: number) => void;
  updateNotes: (id: string | number, notes: string) => void;
  removeItem: (id: string | number, variantId?: string) => void;
  clear: () => void;
  setMode: (m: OrderMode) => void;
  setRestaurant: (id: number, name?: string, tableId?: string | number | null) => void;
  setCharges: (c: Partial<CartCharges>) => void;
  totals: {
    subtotal: number;
    tax: number;
    discount: number;
    delivery: number;
    packing: number;
    tip: number;
    grandTotal: number;
    itemCount: number;
  };
}

const CartCtx = createContext<CartCtxValue | null>(null);

function itemKey(id: string | number, variantId?: string) {
  return `${id}::${variantId ?? ""}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CartState>(() => load());

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota */ }
  }, [state]);

  const totals = useMemo(() => {
    const c = state.charges;
    const t = computeTotals({
      items: state.items,
      taxPercent: c.taxPercent,
      discount: c.discount,
      couponDiscount: c.couponDiscount,
      packing: c.packing,
      delivery: c.delivery,
      tip: c.tip,
    });
    return {
      subtotal: t.subtotal,
      tax: t.tax,
      discount: t.discount,
      delivery: t.delivery,
      packing: t.packing,
      tip: t.tip,
      grandTotal: t.grand_total,
      itemCount: state.items.reduce((n, i) => n + i.quantity, 0),
    };
  }, [state]);

  const value: CartCtxValue = {
    ...state,
    setFulfillment: (v) => setState((s) => ({ ...s, fulfillment: { ...s.fulfillment, ...v } })),
    totals,
    addItem: (item) => setState((s) => {
      const k = itemKey(item.id, item.variantId);
      const existing = s.items.find((i) => itemKey(i.id, i.variantId) === k);
      const items = existing
        ? s.items.map((i) => itemKey(i.id, i.variantId) === k ? { ...i, quantity: i.quantity + item.quantity } : i)
        : [...s.items, item];
      return { ...s, items };
    }),
    updateQty: (id, variantId, qty) => setState((s) => ({
      ...s,
      items: qty <= 0
        ? s.items.filter((i) => itemKey(i.id, i.variantId) !== itemKey(id, variantId))
        : s.items.map((i) => itemKey(i.id, i.variantId) === itemKey(id, variantId) ? { ...i, quantity: qty } : i),
    })),
    updateNotes: (id, notes) => setState((s) => ({
      ...s, items: s.items.map((i) => i.id === id ? { ...i, notes } : i),
    })),
    removeItem: (id, variantId) => setState((s) => ({
      ...s, items: s.items.filter((i) => itemKey(i.id, i.variantId) !== itemKey(id, variantId)),
    })),
    clear: () => setState((s) => ({ ...s, items: [], charges: {} })),
    setMode: (mode) => setState((s) => ({ ...s, mode })),
    setRestaurant: (restaurantId, restaurantName, tableId) => setState((s) => {
      // Switching restaurants clears cart.
      if (s.restaurantId && s.restaurantId !== restaurantId) {
        return { ...EMPTY, restaurantId, restaurantName, tableId };
      }
      return { ...s, restaurantId, restaurantName, tableId };
    }),
    setCharges: (c) => setState((s) => ({ ...s, charges: { ...s.charges, ...c } })),
  };

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const v = useContext(CartCtx);
  if (!v) throw new Error("useCart must be used within CartProvider");
  return v;
}
