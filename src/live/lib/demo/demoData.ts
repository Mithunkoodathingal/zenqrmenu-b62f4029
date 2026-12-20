import { hasFeature } from "@live/lib/subscriptions/model";
import { loadSubscription } from "@live/lib/demo/subscriptions/store";
import { checkCreation } from "@live/lib/demo/subscriptions/routes";
import { logisticsAttach, logisticsOnStatus } from "@live/lib/demo/logistics/routes";
/**
 * TEMPORARY DEMO DATA — for UI review only. Remove this folder (and the
 * `isDemo*` hooks that import it) once the real backend endpoints ship.
 * Switched by Django Admin runtime settings, loaded by src/lib/runtimeConfig.ts before render.
 */
import type { PublicMenuData } from "@live/lib/restaurantApi";
import type { NearbyRestaurant } from "@live/lib/api/delivery";
import type { CustomerMe, CustomerAddress, CustomerOrderSummary } from "@live/lib/api/planned";
import {
  DEMO_WORKING_HOURS as DEFAULT_WORKING_HOURS,
  isRestaurantOpen,
} from "@live/lib/workingHours";
import {
  DEMO_OWNER_RESTAURANT_ID,
  DEMO_OWNER_TABLE_BASE,
  isOwnerDemoOrder,
  isOwnerDemoTable,
  loadDB,
  saveDB,
} from "./owner/db";
import {
  createOwnerOrder,
  emailFromCustomerToken,
  orderOut,
  ownerPublicMenu,
  setOrderStatus,
  handoverFor,
} from "./owner/routes";
import { ownerCateringPackages, savedCateringPackages } from "./cateringStore";
import foodPhotoSrc from "@/assets/dish-spread.jpg";
const foodPhoto = { url: foodPhotoSrc };
import { getDemoDispatch } from "./owner/dispatch";
import { calculateDemoDeliveryQuote } from "./deliveryQuote";

/** Live bindings set once at startup by applyDemoFlags; all false until the runtime config allows them. */
export let DEMO_ENABLED = false;
export let DEMO_DINER = false;
export let DEMO_RESTAURANT = false;
export let DEMO_DISCOVERY = false;
export function applyDemoFlags(f: {
  demo_mode_enabled: boolean;
  demo_diner_enabled: boolean;
  demo_restaurant_enabled: boolean;
  demo_discovery_enabled: boolean;
}) {
  DEMO_ENABLED = f.demo_mode_enabled;
  DEMO_DINER = DEMO_ENABLED && f.demo_diner_enabled;
  DEMO_RESTAURANT = DEMO_ENABLED && f.demo_restaurant_enabled;
  DEMO_DISCOVERY = DEMO_ENABLED && f.demo_discovery_enabled;
}

export const DEMO_CUSTOMER_EMAIL = "demo@orbitdine.com";
export const DEMO_OTP = "123456";
export const DEMO_PASSWORD = "demo1234";
/** Only this exact email is handled by the browser demo; real emails always go to the server. */
export const isDemoEmail = (email: string) =>
  DEMO_DINER && email.trim().toLowerCase() === DEMO_CUSTOMER_EMAIL;
export const DEMO_TOKEN = "demo-customer-token";
export const KOZHIKODE = { latitude: 11.2588, longitude: 75.7804 };

const DEMO_TABLE_BASE = 990000; // table ids 990001..
const DEMO_REST_BASE = 99000; // restaurant ids 99001..
const DEMO_ORDER_BASE = 9900000; // order ids 9900001..

export const isDemoTable = (id: unknown) =>
  DEMO_ENABLED && Number(id) > DEMO_TABLE_BASE && Number(id) < DEMO_TABLE_BASE + 1000;
export const isDemoRestaurant = (id: unknown) =>
  DEMO_DISCOVERY && Number(id) > DEMO_REST_BASE && Number(id) < DEMO_REST_BASE + 1000;
export const isDemoOrder = (id: unknown) => DEMO_ENABLED && Number(id) > DEMO_ORDER_BASE;
export const isDemoToken = (t?: string | null) =>
  DEMO_DINER && !!t && (t === DEMO_TOKEN || t.startsWith(`${DEMO_TOKEN}:`));
/** Demo sessions encode the customer's email so several demo diners can coexist. */
export const demoTokenFor = (email: string) =>
  email.toLowerCase() === DEMO_CUSTOMER_EMAIL ? DEMO_TOKEN : `${DEMO_TOKEN}:${email.toLowerCase()}`;

type Item = {
  name: string;
  price: number;
  veg: boolean;
  desc: string;
  cat: string;
  addons?: [string, number][];
};
interface DemoRestaurant {
  n: number;
  name: string;
  area: string;
  lat: number;
  lng: number;
  cuisines: string[];
  rating: number;
  phone: string;
  email: string;
  prep: number;
  items: Item[];
}

const R: DemoRestaurant[] = [
  {
    n: 1,
    name: "Paragon Kozhikode (Demo)",
    area: "Kannur Road, Nadakkavu",
    lat: 11.2685,
    lng: 75.7838,
    cuisines: ["Kerala", "Biryani", "Seafood"],
    rating: 4.6,
    phone: "+91 9000000001",
    email: "paragon.demo@example.com",
    prep: 25,
    items: [
      {
        name: "Kozhikodan Chicken Biryani",
        price: 260,
        veg: false,
        desc: "Kaima rice, ghee, fried onions",
        cat: "Biryani",
        addons: [
          ["Extra raita", 20],
          ["Boiled egg", 15],
        ],
      },
      {
        name: "Mutton Biryani",
        price: 340,
        veg: false,
        desc: "Slow-cooked dum mutton",
        cat: "Biryani",
      },
      {
        name: "Fish Mango Curry",
        price: 280,
        veg: false,
        desc: "Seer fish in raw mango gravy",
        cat: "Seafood",
      },
      {
        name: "Kallummakkaya Fry",
        price: 220,
        veg: false,
        desc: "Spicy mussels fry",
        cat: "Seafood",
      },
      {
        name: "Malabar Parotta",
        price: 25,
        veg: true,
        desc: "Layered flaky flatbread",
        cat: "Breads",
      },
      { name: "Appam (2 pcs)", price: 40, veg: true, desc: "Lacy rice hoppers", cat: "Breads" },
    ],
  },
  {
    n: 2,
    name: "Rahmath Hotel (Demo)",
    area: "Kuttichira",
    lat: 11.2462,
    lng: 75.7742,
    cuisines: ["Kerala", "Biryani"],
    rating: 4.4,
    phone: "+91 9000000002",
    email: "rahmath.demo@example.com",
    prep: 20,
    items: [
      {
        name: "Beef Biryani",
        price: 200,
        veg: false,
        desc: "Famous Rahmath-style",
        cat: "Biryani",
      },
      {
        name: "Chicken Fry",
        price: 160,
        veg: false,
        desc: "Crispy Malabar spices",
        cat: "Starters",
      },
      { name: "Sulaimani", price: 15, veg: true, desc: "Lemon black tea", cat: "Beverages" },
      { name: "Pathiri (3 pcs)", price: 36, veg: true, desc: "Thin rice flatbread", cat: "Breads" },
    ],
  },
  {
    n: 3,
    name: "Beach Cafe Kozhikode (Demo)",
    area: "Kozhikode Beach Road",
    lat: 11.2551,
    lng: 75.771,
    cuisines: ["Cafe", "Fast Food", "Beverages"],
    rating: 4.2,
    phone: "+91 9000000003",
    email: "beachcafe.demo@example.com",
    prep: 15,
    items: [
      {
        name: "Chicken Burger",
        price: 180,
        veg: false,
        desc: "Grilled patty, cheese",
        cat: "Burgers",
        addons: [
          ["Extra cheese", 30],
          ["Fries", 60],
        ],
      },
      {
        name: "Veg Club Sandwich",
        price: 140,
        veg: true,
        desc: "Triple-decker",
        cat: "Sandwiches",
      },
      { name: "Cold Coffee", price: 120, veg: true, desc: "With ice cream", cat: "Beverages" },
      { name: "Fresh Lime Soda", price: 60, veg: true, desc: "Sweet or salt", cat: "Beverages" },
    ],
  },
  {
    n: 4,
    name: "Zain's Hotel (Demo)",
    area: "Convent Road",
    lat: 11.2516,
    lng: 75.779,
    cuisines: ["Kerala", "Arabian"],
    rating: 4.5,
    phone: "+91 9000000004",
    email: "zains.demo@example.com",
    prep: 20,
    items: [
      { name: "Unnakaya", price: 30, veg: true, desc: "Banana snack with cashew", cat: "Snacks" },
      { name: "Chatti Pathiri", price: 90, veg: false, desc: "Layered Malabar pie", cat: "Snacks" },
      {
        name: "Chicken Mandi",
        price: 320,
        veg: false,
        desc: "Arabian smoked rice",
        cat: "Arabian",
      },
      {
        name: "Al Faham (Half)",
        price: 260,
        veg: false,
        desc: "Charcoal grilled chicken",
        cat: "Arabian",
      },
    ],
  },
  {
    n: 5,
    name: "Hotel Sagar (Demo)",
    area: "Mavoor Road",
    lat: 11.262,
    lng: 75.793,
    cuisines: ["South Indian", "North Indian", "Chinese"],
    rating: 4.1,
    phone: "+91 9000000005",
    email: "sagar.demo@example.com",
    prep: 18,
    items: [
      {
        name: "Masala Dosa",
        price: 80,
        veg: true,
        desc: "With sambar & chutney",
        cat: "South Indian",
      },
      {
        name: "Paneer Butter Masala",
        price: 210,
        veg: true,
        desc: "Creamy tomato gravy",
        cat: "North Indian",
      },
      { name: "Chicken Fried Rice", price: 190, veg: false, desc: "Wok-tossed", cat: "Chinese" },
      { name: "Gobi Manchurian", price: 150, veg: true, desc: "Dry or gravy", cat: "Chinese" },
    ],
  },
  {
    n: 6,
    name: "Sweet Street Bakery (Demo)",
    area: "SM Street (Mittai Theruvu)",
    lat: 11.2495,
    lng: 75.7765,
    cuisines: ["Bakery", "Desserts"],
    rating: 4.3,
    phone: "+91 9000000006",
    email: "sweetstreet.demo@example.com",
    prep: 10,
    items: [
      {
        name: "Kozhikodan Halwa (250g)",
        price: 120,
        veg: true,
        desc: "Classic black halwa",
        cat: "Sweets",
      },
      {
        name: "Banana Chips (200g)",
        price: 90,
        veg: true,
        desc: "Coconut-oil fried",
        cat: "Snacks",
      },
      {
        name: "Red Velvet Pastry",
        price: 85,
        veg: true,
        desc: "Cream cheese frosting",
        cat: "Cakes",
      },
    ],
  },
];

export const demoTableIdFor = (n: number) => DEMO_TABLE_BASE + n;

function haversine(aLat: number, aLng: number, bLat: number, bLng: number) {
  const toR = (d: number) => (d * Math.PI) / 180;
  const dLat = toR(bLat - aLat),
    dLng = toR(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toR(aLat)) * Math.cos(toR(bLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Distances are from the diner; if the diner is far from Kozhikode, from the city centre. */
export function demoNearby(lat: number, lng: number): NearbyRestaurant[] {
  const o = { latitude: lat, longitude: lng };
  return R.map((r): NearbyRestaurant => ({
    id: DEMO_REST_BASE + r.n,
    name: r.name,
    logo: null,
    cover_image: foodPhoto.url,
    distance_km: Math.round(haversine(o.latitude, o.longitude, r.lat, r.lng) * 10) / 10,
    inside_delivery_area: true,
    free_delivery_km: 3,
    charge_per_extra_km: 10,
    minimum_delivery_order: 150,
    pickup_available: true,
    delivery_available: true,
    max_delivery_km: 10,
    average_prep_minutes: r.prep,
    rating: r.rating,
    currency_symbol: "₹",
    latitude: r.lat,
    longitude: r.lng,
    address: `${r.area}, Kozhikode`,
    working_hours: DEFAULT_WORKING_HOURS,
    cuisine: r.cuisines,
    is_open: isRestaurantOpen(DEFAULT_WORKING_HOURS).open,
    catering_available: r.n === 1 || r.n === 4,
    offers: r.n === 1 ? ["Demo offer: 10% off selected meals"] : [],
    href: `/menu/${demoTableIdFor(r.n)}`,
  }))
    .concat([ownerNearby(o.latitude, o.longitude)])
    .sort((a, b) => a.distance_km - b.distance_km);
}

/** The demo owner's restaurant, built from the owner's demo dashboard data. */
function ownerNearby(lat: number, lng: number): NearbyRestaurant {
  const db = loadDB();
  const rl = Number(db.location.latitude),
    rg = Number(db.location.longitude);
  const hours = db.hours as typeof DEFAULT_WORKING_HOURS;
  return {
    id: DEMO_OWNER_RESTAURANT_ID,
    name: String(db.restaurant.name),
    logo: null,
    cover_image: foodPhoto.url,
    distance_km: Math.round(haversine(lat, lng, rl, rg) * 10) / 10,
    inside_delivery_area: true,
    free_delivery_km: Number(db.zone.free_delivery_km),
    charge_per_extra_km: Number(db.zone.charge_per_extra_km),
    minimum_delivery_order: Number(db.zone.minimum_delivery_order),
    pickup_available: !!db.zone.enable_pickup,
    delivery_available: !!db.zone.enable_delivery,
    max_delivery_km: Number(db.zone.max_delivery_km),
    average_prep_minutes: Number(db.zone.average_prep_minutes),
    rating: 4.5,
    currency_symbol: "₹",
    latitude: rl,
    longitude: rg,
    address: String(db.location.address),
    working_hours: hours,
    cuisine: db.restaurant.cuisines as string[],
    is_open: isRestaurantOpen(hours).open,
    catering_available: ownerCateringPackages(DEMO_OWNER_RESTAURANT_ID).length > 0,
    offers: db.coupons
      .filter((c) => c.is_active && c.show_on_menu && c.audience === "everyone")
      .map((c) => c.description || c.code),
    href: `/menu/${DEMO_OWNER_TABLE_BASE + 1}`,
  };
}

export function demoMenu(tableId: string | number): PublicMenuData {
  if (isOwnerDemoTable(tableId))
    return ownerPublicMenu(loadDB(), Number(tableId)) as PublicMenuData;
  const r = R.find((x) => demoTableIdFor(x.n) === Number(tableId)) ?? R[0];
  const cats = Array.from(new Set(r.items.map((i) => i.cat)));
  let addonId = r.n * 100;
  return {
    restaurant: {
      id: DEMO_REST_BASE + r.n,
      name: r.name,
      address: `${r.area}, Kozhikode, Kerala`,
      logo: null,
      cover_image: null,
      phone: r.phone,
      email: r.email,
      cuisines: r.cuisines,
      google_business_url:
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(r.name.replace(" (Demo)", "") + " Kozhikode"),
    },
    table_number: "1",
    categories: cats.map((c, i) => ({ id: r.n * 10 + i, name: c })),
    items: r.items.map((it, i) => ({
      id: r.n * 1000 + i,
      name: it.name,
      price: it.price,
      description: it.desc,
      category: r.n * 10 + cats.indexOf(it.cat),
      is_available: true,
      image: null,
      is_veg: it.veg,
      addons: (it.addons ?? []).map(([name, price]) => ({ id: ++addonId, name, price })),
    })),
  } as PublicMenuData;
}

export function demoReviews(restaurantId: number | string) {
  const r = R.find((x) => DEMO_REST_BASE + x.n === Number(restaurantId));
  const rating = r?.rating ?? 4.3;
  return {
    count: 3,
    average_rating: rating,
    reviews: [
      {
        id: 1,
        restaurant_rating: 5,
        rating: 5,
        comment: "Loved the food, quick service!",
        customer_name: "Anjali",
        created_at: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 2,
        restaurant_rating: 4,
        rating: 4,
        comment: "Good taste, slightly spicy.",
        customer_name: "Faisal",
        created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
      },
      {
        id: 3,
        restaurant_rating: 4,
        rating: 4,
        comment: "Will order again.",
        customer_name: "Rahul",
        created_at: new Date(Date.now() - 7 * 86400000).toISOString(),
      },
    ],
  };
}

// ─── Demo customer store (localStorage) ─────────────────────────────────────
// The original demo diner lives under SK; diners who register in the demo get
// their own entry in CK2 keyed by email.
const SK = "zen_demo_store";
const CK2 = "zen_demo_customers";
type DemoStore = {
  me: CustomerMe;
  addresses: CustomerAddress[];
  orders: (CustomerOrderSummary & { items: { name: string; quantity: number; price: number }[] })[];
};
const fresh = (): DemoStore => ({
  me: {
    id: 1,
    name: "Demo Diner",
    email: DEMO_CUSTOMER_EMAIL,
    phone: "+91 9000000000",
    email_verified: true,
    marketing_opt_in: false,
  },
  addresses: [
    {
      id: 1,
      label: "Home",
      recipient_name: "Demo Diner",
      phone: "+91 9000000000",
      house: "12/345, Green Villa",
      street: "Mavoor Road",
      area: "Arayidathupalam",
      city: "Kozhikode",
      state: "Kerala",
      postal_code: "673004",
      latitude: 11.261,
      longitude: 75.7905,
      is_default: true,
    },
  ],
  orders: [
    {
      id: DEMO_ORDER_BASE + 1,
      order_number: "DEMO-1",
      restaurant_name: "Paragon Kozhikode (Demo)",
      order_type: "delivery",
      status: "completed",
      total_price: 545,
      created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
      can_review: true,
      reviewed: false,
      items: [
        { name: "Kozhikodan Chicken Biryani", quantity: 2, price: 260 },
        { name: "Malabar Parotta", quantity: 1, price: 25 },
      ],
    },
  ],
});
const loadOthers = (): Record<string, DemoStore> => {
  try {
    return JSON.parse(localStorage.getItem(CK2) || "{}") ?? {};
  } catch {
    return {};
  }
};
const sessionEmail = (): string => {
  try {
    return (
      emailFromCustomerToken(
        `Bearer ${JSON.parse(localStorage.getItem("zen_customer_session") || "null")?.access ?? ""}`,
      ) ?? DEMO_CUSTOMER_EMAIL
    );
  } catch {
    return DEMO_CUSTOMER_EMAIL;
  }
};
export const demoStore = {
  /** Store for `email`, defaulting to the signed-in demo diner. */
  get(email: string = sessionEmail()): DemoStore {
    const e = email.toLowerCase();
    if (e === DEMO_CUSTOMER_EMAIL) {
      try {
        return JSON.parse(localStorage.getItem(SK) || "null") ?? fresh();
      } catch {
        return fresh();
      }
    }
    return (
      loadOthers()[e] ?? {
        me: { id: 0, name: "", email: e, email_verified: true },
        addresses: [],
        orders: [],
      }
    );
  },
  set(s: DemoStore, email: string = s.me.email || sessionEmail()) {
    const e = email.toLowerCase();
    if (e === DEMO_CUSTOMER_EMAIL) {
      localStorage.setItem(SK, JSON.stringify(s));
      return;
    }
    const all = loadOthers();
    all[e] = s;
    localStorage.setItem(CK2, JSON.stringify(all));
  },
  exists(email: string) {
    const e = email.trim().toLowerCase();
    return e === DEMO_CUSTOMER_EMAIL || !!loadOthers()[e];
  },
  register(me: Omit<CustomerMe, "id" | "email_verified">): DemoStore {
    const s: DemoStore = {
      me: {
        ...me,
        email: me.email.toLowerCase(),
        id: Date.now() % 1e9,
        email_verified: true,
        marketing_consent_at: me.marketing_opt_in ? new Date().toISOString() : null,
      },
      addresses: [],
      orders: [],
    };
    this.set(s, s.me.email);
    return s;
  },
};

// ─── Demo dine-in orders ────────────────────────────────────────────────────
const OK = "zen_demo_orders";
type DemoOrder = Record<string, unknown> & { id: number; created_ms: number };
const loadOrders = (): DemoOrder[] => {
  try {
    return JSON.parse(localStorage.getItem(OK) || "[]");
  } catch {
    return [];
  }
};

/** Orders for the demo owner's restaurant land in the owner's demo dashboard. */
export const isOwnerDemoOrderPayload = (p: { table?: unknown; restaurant?: unknown }) =>
  DEMO_ENABLED && (isOwnerDemoTable(p.table) || Number(p.restaurant) === DEMO_OWNER_RESTAURANT_ID);

export function ownerDemoCreateOrder(payload: Record<string, unknown>) {
  const db = loadDB();
  let token: string | null = null;
  try {
    token = JSON.parse(localStorage.getItem("zen_customer_session") || "null")?.access ?? null;
  } catch {
    /* guest */
  }
  const email = isDemoToken(token) ? emailFromCustomerToken(`Bearer ${token}`) : null;
  const me = email ? demoStore.get(email).me : undefined;
  const saved = email
    ? demoStore.get(email).addresses.find((a) => a.id === Number(payload.address_id))
    : undefined;
  const enriched = saved
    ? {
        ...payload,
        customer_address:
          saved.full_address ||
          [saved.house, saved.street, saved.area, saved.city, saved.state, saved.postal_code]
            .filter(Boolean)
            .join(", "),
        delivery_latitude: Number(saved.latitude),
        delivery_longitude: Number(saved.longitude),
      }
    : payload;
  const res = createOwnerOrder(
    db,
    enriched,
    email,
    me && { name: me.name, phone: me.phone, marketing_opt_in: !!me.marketing_opt_in },
  );
  if (res.status >= 400) throw new Error((res.data as { detail: string }).detail);
  saveDB(db);
  return res.data as Record<string, unknown>;
}

export function demoCreateOrder(payload: {
  table?: unknown;
  restaurant?: unknown;
  order_type?: string;
  customer_name?: string;
  items?: { food_item_id: number; quantity: number; selected_addons_ids?: number[] }[];
}) {
  if (isOwnerDemoOrderPayload(payload))
    return ownerDemoCreateOrder(payload as Record<string, unknown>);
  // Dine-in orders name a demo table; pickup/delivery orders only name the restaurant.
  const byRestaurant = !isDemoTable(payload.table)
    ? R.find((x) => DEMO_REST_BASE + x.n === Number(payload.restaurant))
    : undefined;
  const tableId = byRestaurant ? demoTableIdFor(byRestaurant.n) : Number(payload.table);
  const menu = demoMenu(tableId);
  const items = (payload.items ?? []).map((i) => {
    const it = menu.items.find((m) => m.id === i.food_item_id);
    const addons = (it?.addons ?? []).filter((a) => i.selected_addons_ids?.includes(a.id));
    const price = (it?.price ?? 0) + addons.reduce((s, a) => s + a.price, 0);
    return {
      id: i.food_item_id,
      food_item: i.food_item_id,
      food_item_name: it?.name ?? "Item",
      name: it?.name ?? "Item",
      quantity: i.quantity,
      price,
    };
  });
  const list = loadOrders();
  const extra = payload as typeof payload & {
    address_id?: number;
    customer_note?: string;
    customer_phone?: string;
    tip_amount?: number;
  };
  const address = demoStore.get().addresses.find((a) => a.id === extra.address_id);
  const quote =
    payload.order_type === "delivery" && address?.latitude != null && address.longitude != null
      ? demoDeliveryQuote(
          Number(menu.restaurant.id),
          Number(address.latitude),
          Number(address.longitude),
        )
      : null;
  if (quote && !quote.inside_area)
    throw new Error("This address is outside the restaurant's delivery area.");
  const id = DEMO_ORDER_BASE + 100 + list.length + 1;
  const order: DemoOrder = {
    id,
    order_number: `DEMO-${id - DEMO_ORDER_BASE}`,
    table: byRestaurant ? null : tableId,
    table_number: byRestaurant ? null : "1",
    restaurant: menu.restaurant.id,
    restaurant_name: menu.restaurant.name,
    order_type: payload.order_type ?? "dinein",
    ...((r) =>
      r
        ? { restaurant_latitude: r.lat, restaurant_longitude: r.lng, restaurant_phone: r.phone }
        : {})(R.find((x) => DEMO_REST_BASE + x.n === menu.restaurant.id)),
    customer_name: payload.customer_name ?? "",
    status: "pending",
    items,
    customer_phone: extra.customer_phone,
    customer_note: extra.customer_note,
    ...(address
      ? {
          customer_address:
            address.full_address ||
            [
              address.house,
              address.street,
              address.area,
              address.city,
              address.state,
              address.postal_code,
            ]
              .filter(Boolean)
              .join(", "),
          delivery_latitude: address.latitude,
          delivery_longitude: address.longitude,
        }
      : {}),
    delivery_charge: quote?.delivery_charge ?? 0,
    tip_amount: extra.tip_amount ?? 0,
    payment_method:
      (payload as { payment_method?: string }).payment_method === "online" ? "online" : "cash",
    payment_status: "pending",
    customer_email: sessionEmail(),
    is_test_order: true,
    ...(byRestaurant
      ? {
          handover_code: String(1000 + Math.floor(Math.random() * 9000)),
          handover_confirmed_at: null,
        }
      : {}),
    total_price:
      items.reduce((s, i) => s + i.price * i.quantity, 0) +
      (quote?.delivery_charge ?? 0) +
      (extra.tip_amount ?? 0),
    created_at: new Date().toISOString(),
    created_ms: Date.now(),
  };
  const lq = (payload as { logistics_quote_id?: number }).logistics_quote_id;
  if (payload.order_type === "delivery" && lq) {
    // OrbitDine logistics: the approved checkout quote replaces the restaurant's own delivery charge.
    const food = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const charge = logisticsAttach({
      quote_id: Number(lq),
      order_id: order.id,
      order_number: String(order.order_number),
      customer_name: String(order.customer_name ?? ""),
      payment_method: order.payment_method === "online" ? "online" : "cash",
      food_total_rupees: food,
    });
    order.delivery_charge = charge;
    order.total_price = food + charge + (extra.tip_amount ?? 0);
  }
  localStorage.setItem(OK, JSON.stringify([...list, order]));
  return order;
}

export function demoDeliveryQuote(id: number, latitude: number, longitude: number) {
  const r = demoNearby(KOZHIKODE.latitude, KOZHIKODE.longitude).find((r) => r.id === id);
  if (!r || r.latitude == null || r.longitude == null)
    throw new Error("Restaurant location unavailable.");
  return calculateDemoDeliveryQuote(
    {
      latitude: r.latitude,
      longitude: r.longitude,
      max_km: r.max_delivery_km ?? 10,
      free_km: r.free_delivery_km,
      per_km: r.charge_per_extra_km,
      minimum: r.minimum_delivery_order,
      prep: r.average_prep_minutes,
      enabled: r.delivery_available,
    },
    { latitude, longitude },
  );
}

/** Demo orders move forward on their own: received → preparing (20s) → ready (40s) → completed (60s). */
export function demoGetOrder(id: number) {
  if (isOwnerDemoOrder(id)) {
    // Owner-restaurant orders only move when the demo owner changes their status.
    const db = loadDB();
    const own = db.orders.find((x) => x.id === id);
    return own ? orderOut(db, own) : null;
  }
  const o = loadOrders().find((x) => x.id === id);
  if (!o) return null;
  const s = (Date.now() - o.created_ms) / 1000;
  if (o.order_type === "pickup" || o.order_type === "delivery") {
    // Pickup/delivery stop at the handover: only the code check finishes them.
    if (o.handover_confirmed_at)
      return {
        ...o,
        status: o.order_type === "delivery" ? "delivered" : "completed",
        handover_confirmed: true,
      };
    const last = o.order_type === "delivery" ? (s > 60 ? "out_for_delivery" : "ready") : "ready";
    const status = s > 40 ? last : s > 20 ? "preparing" : "confirmed";
    if (o.order_type === "delivery")
      logisticsOnStatus(o.id, status === "out_for_delivery" ? "ready" : status);
    return { ...o, status, handover_confirmed: false };
  }
  return {
    ...o,
    status: s > 60 ? "completed" : s > 40 ? "ready" : s > 20 ? "preparing" : "confirmed",
  };
}

/** Demo stand-in for Razorpay: marks an online demo order paid. No money moves. */
export function demoPayOrder(id: number): boolean {
  if (isOwnerDemoOrder(id)) {
    const db = loadDB();
    const oo = db.orders.find((x) => x.id === id);
    if (!oo || oo.payment_method !== "online") return false;
    oo.payment_status = "paid";
    oo.razorpay_payment_id = `pay_demo_${id}`;
    saveDB(db);
    return true;
  }
  const list = loadOrders();
  const o = list.find((x) => x.id === id);
  if (!o || o.payment_method !== "online") return false;
  o.payment_status = "paid";
  localStorage.setItem(OK, JSON.stringify(list));
  return true;
}

/** Demo stand-in for the rider/counter entering the diner's handover code. */
export function demoConfirmHandover(id: number, code: string): { ok: boolean; message: string } {
  if (isOwnerDemoOrder(id)) {
    const db = loadDB();
    const oo = db.orders.find((x) => x.id === id);
    if (!oo) return { ok: false, message: "Order not found." };
    if (String(handoverFor(oo).code) !== code.trim())
      return { ok: false, message: "That code doesn't match." };
    if (oo.handover_confirmed_at) return { ok: true, message: "Handover already confirmed." };
    if (!["ready", "out_for_delivery"].includes(oo.status))
      return { ok: false, message: "Food must be ready before handover." };
    oo.handover_confirmed_at = new Date().toISOString();
    const result = setOrderStatus(db, oo, "completed");
    if (result) return { ok: false, message: "Could not complete this order." };
    saveDB(db);
    return {
      ok: true,
      message:
        oo.order_type === "delivery"
          ? "Delivered — code confirmed."
          : "Collected — code confirmed.",
    };
  }
  const list = loadOrders();
  const o = list.find((x) => x.id === id);
  if (!o) return { ok: false, message: "Order not found." };
  if (String(o.handover_code) !== code.trim())
    return { ok: false, message: "That code doesn't match." };
  o.handover_confirmed_at = new Date().toISOString();
  if (o.payment_method === "cash") o.payment_status = "paid";
  localStorage.setItem(OK, JSON.stringify(list));
  return {
    ok: true,
    message:
      o.order_type === "delivery" ? "Delivered — code confirmed." : "Collected — code confirmed.",
  };
}

/** Demo pickup/delivery orders placed by this diner, with their current status. */
export function demoDinerOrders(email: string = sessionEmail()) {
  return loadOrders()
    .filter(
      (o) =>
        (o.order_type === "pickup" || o.order_type === "delivery") &&
        String(o.customer_email ?? DEMO_CUSTOMER_EMAIL).toLowerCase() === email.toLowerCase(),
    )
    .map((o) => demoGetOrder(o.id) as Record<string, unknown> | null)
    .filter((o): o is Record<string, unknown> => !!o)
    .concat(ownerDemoDinerOrders(email));
}

/** Pickup/delivery orders this diner placed at the demo owner's restaurant (Orbit Demo Kitchen). */
export function ownerDemoDinerOrders(email: string = sessionEmail()): Record<string, unknown>[] {
  const db = loadDB();
  return db.orders
    .filter(
      (o) => o.order_type !== "dinein" && o.customer_email.toLowerCase() === email.toLowerCase(),
    )
    .map((o) => ({
      ...o,
      status:
        getDemoDispatch(o.id)?.state === "out_for_delivery" && !o.handover_confirmed_at
          ? "out_for_delivery"
          : o.status,
      restaurant_name: "Orbit Demo Kitchen",
      handover_confirmed: !!o.handover_confirmed_at,
    }));
}

/** The demo diner exists only in this browser, so the real server can't accept its orders. */
export const DEMO_DINER_REAL_RESTAURANT_MSG =
  "The demo diner account can order only at the demo restaurants (marked “Demo”). Sign in with a real diner account to order here.";
export function demoDinerBlockedAt(restaurant: unknown, table?: unknown): boolean {
  if (!DEMO_ENABLED) return false;
  if (
    isDemoTable(table) ||
    isDemoRestaurant(restaurant) ||
    isOwnerDemoOrderPayload({ table, restaurant })
  )
    return false;
  let t: string | null = null;
  try {
    t = JSON.parse(localStorage.getItem("zen_customer_session") || "null")?.access ?? null;
  } catch {
    /* none */
  }
  return isDemoToken(t);
}

// ─── Demo catering (packages + enquiries, browser-only, labelled test) ─────
const CATER_KEY = "zen_demo_catering";
const DEMO_CATER_BASE = 9800000;
export const isDemoCateringEnquiry = (id: unknown) =>
  DEMO_ENABLED && Number(id) > DEMO_CATER_BASE && Number(id) < DEMO_CATER_BASE + 100000;
export function demoCateringPackages(restaurantId: number) {
  const saved = savedCateringPackages(restaurantId);
  if (saved) return saved;
  if (restaurantId === DEMO_OWNER_RESTAURANT_ID) return ownerCateringPackages(restaurantId);
  const r = R.find((x) => DEMO_REST_BASE + x.n === Number(restaurantId));
  if (!r || !(r.n === 1 || r.n === 4)) return [];
  const pick = (n: number) => r.items.slice(0, n).map((i) => i.name);
  return [
    {
      id: restaurantId * 10 + 1,
      restaurant: restaurantId,
      name: "Family Feast Platter",
      description: "A shareable spread for small gatherings.",
      pricing: "per_package" as const,
      price: 2400,
      serves: 8,
      min_guests: null,
      items: pick(4),
      is_veg: false,
    },
    {
      id: restaurantId * 10 + 2,
      restaurant: restaurantId,
      name: "Wedding Sadya / Buffet",
      description: "Full buffet with service staff, priced per guest.",
      pricing: "per_guest" as const,
      price: 450,
      serves: null,
      min_guests: 50,
      items: pick(6),
      is_veg: false,
    },
    {
      id: restaurantId * 10 + 3,
      restaurant: restaurantId,
      name: "Office Lunch Box",
      description: "Individually packed meals for teams.",
      pricing: "per_guest" as const,
      price: 220,
      serves: null,
      min_guests: 15,
      items: pick(3),
      is_veg: true,
    },
  ];
}
type DemoCater = Record<string, unknown> & { id: number; created_ms: number };
const loadCater = (): DemoCater[] => {
  try {
    return JSON.parse(localStorage.getItem(CATER_KEY) || "[]");
  } catch {
    return [];
  }
};
export function demoCreateCateringEnquiry(
  input: {
    restaurant: number;
    packages: { package_id: number; quantity: number }[];
    guest_count: number;
  } & Record<string, unknown>,
) {
  if (Number(input.restaurant) === DEMO_OWNER_RESTAURANT_ID) {
    if (!hasFeature(loadSubscription(), "catering"))
      throw new Error("This restaurant needs Pro access for catering.");
    const issue = checkCreation("catering");
    if (issue) throw new Error(issue);
  }
  const pk = demoCateringPackages(input.restaurant);
  const total = input.packages.reduce((s, l) => {
    const p = pk.find((x) => x.id === l.package_id);
    if (!p) return s;
    return (
      s +
      (p.pricing === "per_guest"
        ? p.price * Math.max(input.guest_count, p.min_guests ?? 0) * l.quantity
        : p.price * l.quantity)
    );
  }, 0);
  const list = loadCater();
  const id = DEMO_CATER_BASE + list.length + 1;
  const r = R.find((x) => DEMO_REST_BASE + x.n === Number(input.restaurant));
  const row: DemoCater = {
    ...input,
    id,
    reference: `CAT-DEMO-${list.length + 1}`,
    status: "requested",
    estimated_total: total,
    quoted_total: null,
    restaurant_name: r?.name,
    created_at: new Date().toISOString(),
    created_ms: Date.now(),
    is_test_order: true,
  };
  localStorage.setItem(CATER_KEY, JSON.stringify([...list, row]));
  return row as never;
}
/** Demo enquiries get a quote after 20s so the status page can be tried. */
export function demoGetCateringEnquiry(id: number) {
  const o = loadCater().find((x) => x.id === id);
  if (!o) throw new Error("Enquiry not found");
  // The owner's demo restaurant is manually quoted; canned restaurants retain their guided simulation.
  const quoted =
    Number(o.restaurant) !== DEMO_OWNER_RESTAURANT_ID &&
    o.status === "requested" &&
    Date.now() - o.created_ms > 20_000;
  return {
    ...o,
    status: quoted ? "quoted" : o.status,
    quoted_total: quoted ? o.estimated_total : o.quoted_total,
  } as never;
}
