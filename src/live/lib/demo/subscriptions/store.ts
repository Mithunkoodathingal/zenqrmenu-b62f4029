import {
  seedSubscription,
  reconcile,
  type Subscription,
  type Usage,
} from "@live/lib/subscriptions/model";
import { loadDB, DEMO_OWNER_RESTAURANT_ID } from "../owner/db";
export const subscriptionKey = (id: number) => `orbitdine_subscription_v1_${id}`;
export function saveSubscription(s: Subscription) {
  localStorage.setItem(subscriptionKey(s.restaurantId), JSON.stringify(s));
  return s;
}
export function loadSubscription(id = DEMO_OWNER_RESTAURANT_ID) {
  let s: Subscription;
  try {
    const raw = JSON.parse(localStorage.getItem(subscriptionKey(id)) || "null");
    s = raw?.version === 1 && raw.restaurantId === id ? raw : seedSubscription(id);
  } catch {
    s = seedSubscription(id);
  }
  return saveSubscription(reconcile(s));
}
export function usageSnapshot(): Usage {
  const db = loadDB();
  let catering = 0;
  try {
    catering = JSON.parse(localStorage.getItem("zen_demo_catering") || "[]").filter(
      (e: { restaurant: number }) => e.restaurant === DEMO_OWNER_RESTAURANT_ID,
    ).length;
  } catch {
    /* empty */
  }
  const month = new Date().toISOString().slice(0, 7);
  const bytes = new Blob([JSON.stringify(db)]).size;
  return {
    tables: db.tables.length,
    branches: db.branches.length,
    staff: db.staff.length,
    menu_items: db.items.length,
    orders: db.orders.filter((o) => o.created_at.startsWith(month)).length,
    storage: Math.round((bytes / 1024 / 1024) * 100) / 100,
    marketing: db.campaigns.length,
    catering,
  };
}
