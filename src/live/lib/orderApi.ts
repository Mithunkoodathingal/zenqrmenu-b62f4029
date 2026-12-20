import { isDemoTable, isDemoOrder, isDemoRestaurant, demoCreateOrder, demoGetOrder, isOwnerDemoOrderPayload, demoDinerBlockedAt, DEMO_DINER_REAL_RESTAURANT_MSG } from "@live/lib/demo/demoData";
import { authHeaders, authFetch } from "./auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.orbitdine.com";

// ─── Types ───

export interface OrderItemPayload {
  food_item_id: number;
  quantity: number;
  selected_addons_ids?: number[];
}

export interface CreateOrderPayload {
  restaurant?: number;
  table?: number | string | null;
  order_type?: "dinein" | "pickup" | "delivery";
  customer_email?: string;
  customer_note?: string;
  address_id?: number;
  scheduled_time?: string;
  utensils_needed?: boolean;
  tip_amount?: number;
  tip_recipient?: "driver" | "restaurant";
  customer_name?: string;
  customer_phone?: string;
  coupon_code?: string;
  payment_method?: "online" | "cash";
  branch?: number;
  items: OrderItemPayload[];
}

export interface OrderItem {
  id?: number;
  menu_item_id?: number;
  food_item_name?: string;
  name: string;
  quantity: number;
  price: number;
  selected_addons?: unknown[];
}

export interface Order {
  id: number;
  table: number;
  table_number: string;
  customer_name?: string;
  customer_phone?: string;
  total_price: number;
  status: "pending" | "confirmed" | "preparing" | "ready" | "completed" | "cancelled";
  kitchen_status?: string;
  created_at: string;
  items: OrderItem[];
  order_type?: "dinein" | "pickup" | "delivery";
  customer_address?: string;
  branch_name?: string;
  delivery_partner?: { id: number; name: string; phone?: string } | null;
  /** Ingredient stock state: reserved on confirm, deducted on complete, released on cancel. */
  stock_state?: "reserved" | "deducted" | "released" | "not_reserved" | "no_recipe";
  discount_amount?: number;
  coupon_code?: string;
}

// Normalize raw backend order to our Order type
function normalizeOrder(raw: any, fallbackOrderId?: number): Order {
  const orderItems = (raw.order_items || raw.items || []).map((item: any) => ({
    id: item.id,
    menu_item_id: item.menu_item_id || item.food_item_id,
    name: item.food_item_name || item.name || "Unknown Item",
    quantity: item.quantity || 1,
    price: parseFloat(item.price || item.unit_price || "0"),
    selected_addons: item.selected_addons || [],
  }));

  return {
    id: raw.id ?? fallbackOrderId ?? 0,
    table: Number(raw.table ?? 0),
    table_number: String(raw.table_number || raw.table || ""),
    customer_name: raw.customer_name || undefined,
    customer_phone: raw.customer_phone || undefined,
    total_price: parseFloat(raw.total_price_cached || raw.total_price || raw.total || "0"),
    status: raw.status || raw.kitchen_status || "pending",
    kitchen_status: raw.kitchen_status || undefined,
    created_at: raw.created_at || new Date().toISOString(),
    items: orderItems,
    order_type: raw.order_type === "dine_in" ? "dinein" : raw.order_type || undefined,
    customer_address: raw.customer_address || undefined,
    branch_name: raw.branch_name || undefined,
    delivery_partner: raw.delivery_partner && typeof raw.delivery_partner === "object"
      ? { id: raw.delivery_partner.id, name: raw.delivery_partner.name, phone: raw.delivery_partner.phone }
      : null,
    stock_state: raw.stock_state || undefined,
    discount_amount: raw.discount_amount != null ? Number(raw.discount_amount) : undefined,
    coupon_code: raw.coupon_code || undefined,
  };
}

// ─── Public: Place order (no auth) ───

function customerToken(): string | null {
  try { return JSON.parse(localStorage.getItem("zen_customer_session") || "null")?.access ?? null; } catch { return null; }
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order | null> {
  // Pickup/delivery orders carry no table, so demo restaurants are matched by restaurant ID too.
  if (isDemoTable(payload.table) || isDemoRestaurant(payload.restaurant) || isOwnerDemoOrderPayload(payload)) return normalizeOrder(demoCreateOrder(payload as never));
  // Never send the browser-only demo token to the real server for pickup/delivery.
  if (payload.order_type !== "dinein" && demoDinerBlockedAt(payload.restaurant, payload.table)) throw new Error(DEMO_DINER_REAL_RESTAURANT_MSG);
  const res = await fetch(`${BASE_URL}/menu/api/orders/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      // Signed-in customers send their own token so the order joins their history.
      // Pickup/delivery are refused by the server without it.
      ...(customerToken() ? { Authorization: `Bearer ${customerToken()}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const rawBody = await res.text().catch(() => "");

  if (!res.ok) {
    console.error("[createOrder] failed:", res.status, rawBody);
    let message = `Failed to place order (${res.status})`;
    try {
      const parsed = rawBody ? JSON.parse(rawBody) : null;
      message = parsed?.detail || parsed?.message || parsed?.error || message;
    } catch {
      if (rawBody) message = rawBody;
    }
    throw new Error(message);
  }

  if (!rawBody) return null;

  try {
    const parsed = JSON.parse(rawBody);
    return normalizeOrder(parsed);
  } catch {
    return null;
  }
}

// ─── Public: Fetch order status by ID (no auth) ───

export async function fetchPublicOrder(orderId: number): Promise<Order | null> {
  if (isDemoOrder(orderId)) { const d = demoGetOrder(orderId); return d ? normalizeOrder(d) : null; }
  try {
    const url = `${BASE_URL}/menu/api/orders/${orderId}/public/?_=${Date.now()}`;
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
      cache: "no-store",
    });

    const rawBody = await res.text().catch(() => "");
    console.log("[fetchPublicOrder] response:", { orderId, status: res.status, body: rawBody });

    if (!res.ok) {
      console.warn("[fetchPublicOrder] failed:", orderId, res.status, rawBody);
      return null;
    }

    if (!rawBody) return null;

    const data = JSON.parse(rawBody);
    return normalizeOrder(data, orderId);
  } catch (error) {
    console.warn("[fetchPublicOrder] error:", orderId, error);
    return null;
  }
}

// ─── Public: Fetch active orders for a table (no auth) ───

export async function fetchTableOrders(tableId: number | string): Promise<Order[]> {
  try {
    const res = await fetch(`${BASE_URL}/menu/api/table/${tableId}/orders/`, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data.map(normalizeOrder) : [];
  } catch {
    return [];
  }
}

// ─── Dashboard: List orders (auth required) ───

export async function fetchOrders(restaurantId?: number): Promise<Order[]> {
  const params = restaurantId ? `?restaurant_id=${restaurantId}` : "";
  const res = await authFetch(`${BASE_URL}/menu/api/orders/${params}`, {
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error("Failed to fetch orders");
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeOrder) : [];
}

// ─── Dashboard: Delete order (auth required) ───

export async function deleteOrder(orderId: number): Promise<void> {
  const res = await authFetch(`${BASE_URL}/menu/api/orders/${orderId}/`, {
    method: "DELETE",
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to delete order");
}

// ─── Dashboard: Update order status (auth required) ───

export async function updateOrderStatus(
  orderId: number,
  status: Order["status"]
): Promise<Order> {
  const res = await authFetch(`${BASE_URL}/menu/api/orders/${orderId}/`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    // Order.status is the authoritative workflow field shared with KDS
    // (the KDS board reads Order.status first).
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    let msg = "Failed to update order status";
    try {
      const d = JSON.parse(body);
      msg = d.detail || d.error || Object.entries(d).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join(" · ") || msg;
    } catch { /* keep default */ }
    throw new Error(msg);
  }
  return normalizeOrder(await res.json(), orderId);
}

