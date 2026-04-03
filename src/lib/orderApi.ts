import { authHeaders } from "./auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://www.zenqrmenu.com";

// ─── Types ───

export interface OrderItemPayload {
  food_item_id: number;
  quantity: number;
  selected_addons_ids?: number[];
}

export interface CreateOrderPayload {
  table: number | string;
  customer_name?: string;
  customer_phone?: string;
  items: OrderItemPayload[];
}

export interface OrderItem {
  menu_item_id: number;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  table_number: string;
  customer_name?: string;
  customer_phone?: string;
  total_price: number;
  status: "pending" | "confirmed" | "preparing" | "completed" | "cancelled";
  created_at: string;
  items?: OrderItem[];
}

// ─── Public: Place order (no auth) ───

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const res = await fetch(`${BASE_URL}/menu/api/orders/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errorBody = await res.text().catch(() => "");
    console.error("[createOrder] failed:", res.status, errorBody);
    throw new Error(`Failed to place order: ${res.status}`);
  }
  return res.json();
}

// ─── Dashboard: List orders (auth required) ───

export async function fetchOrders(restaurantId?: number): Promise<Order[]> {
  const params = restaurantId ? `?restaurant_id=${restaurantId}` : "";
  const res = await fetch(`${BASE_URL}/menu/api/orders/${params}`, {
    headers: { Accept: "application/json", ...authHeaders() },
    credentials: "include",
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error("Failed to fetch orders");
  return res.json();
}

// ─── Dashboard: Update order status (auth required) ───

export async function updateOrderStatus(
  orderId: number,
  status: Order["status"]
): Promise<Order> {
  const res = await fetch(`${BASE_URL}/menu/api/orders/${orderId}/`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...authHeaders(),
    },
    credentials: "include",
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Failed to update order status");
  return res.json();
}
