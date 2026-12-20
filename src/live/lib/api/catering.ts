/**
 * Catering — a separate ordering experience from pickup/delivery.
 *
 * SERVER CONTRACT (not on the server yet; 404/405/501 → NotAvailableYet → ServerPending):
 *   GET  /menu/api/restaurants/{id}/catering-packages/
 *        → CateringPackage[]
 *   POST /menu/api/catering/enquiries/          (Authorization: Bearer <customer token>)
 *        body CateringEnquiryInput → 201 CateringEnquiry
 *   GET  /menu/api/catering/enquiries/{id}/     (customer token) → CateringEnquiry
 * Statuses: requested → quoted → confirmed → preparing → completed | cancelled.
 * The server prices the enquiry (packages × quantity, per-guest packages × guests);
 * the client total is a preview only. No payment is taken at enquiry time.
 */
import { http } from "@live/api/client";
import { NotAvailableYet } from "@live/lib/api/planned";
import axios from "axios";
import { demoCateringPackages, demoCreateCateringEnquiry, demoGetCateringEnquiry, isDemoRestaurant, isDemoCateringEnquiry } from "@live/lib/demo/demoData";

export interface CateringPackage {
  id: number; restaurant: number; name: string; description: string;
  /** "per_guest": price × guests; "per_package": price × quantity. */
  pricing: "per_guest" | "per_package";
  price: number; serves?: number | null; min_guests?: number | null;
  items: string[]; image?: string | null; is_veg?: boolean;
}
export type CateringStatus = "requested" | "quoted" | "confirmed" | "preparing" | "completed" | "cancelled";
export interface CateringEnquiryInput {
  restaurant: number;
  packages: { package_id: number; quantity: number }[];
  event_date: string; event_time: string; guest_count: number;
  venue_address: string; contact_name: string; contact_phone: string; contact_email?: string;
  special_instructions?: string;
}
export interface CateringEnquiry extends CateringEnquiryInput {
  id: number; reference: string; status: CateringStatus; estimated_total: number; quoted_total?: number | null;
  restaurant_name?: string; created_at: string; is_test_order?: boolean;
}

/** Client-side preview total; the server's number wins. */
export function cateringEstimate(pkgs: CateringPackage[], sel: Record<number, number>, guests: number): number {
  return pkgs.reduce((sum, p) => {
    const q = sel[p.id] ?? 0;
    if (!q) return sum;
    return sum + (p.pricing === "per_guest" ? p.price * Math.max(guests, p.min_guests ?? 0) * q : p.price * q);
  }, 0);
}

const customerAuth = () => {
  try { const a = JSON.parse(localStorage.getItem("zen_customer_session") || "null")?.access; return a ? { skipAuth: true, headers: { Authorization: `Bearer ${a}` } } : { skipAuth: true }; } catch { return { skipAuth: true }; }
};
async function planned<T>(endpoint: string, fn: () => Promise<T>): Promise<T> {
  try { return await fn(); } catch (e) {
    if (axios.isAxiosError(e) && [404, 405, 501].includes(e.response?.status ?? 0)) throw new NotAvailableYet(endpoint);
    throw e;
  }
}
const later = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 200));

export const cateringApi = {
  packages: (restaurantId: number) => isDemoRestaurant(restaurantId)
    ? later(demoCateringPackages(restaurantId))
    : planned("/menu/api/restaurants/{id}/catering-packages/", () => http.get<CateringPackage[]>(`/menu/api/restaurants/${restaurantId}/catering-packages/`, { skipAuth: true })),
  submit: (input: CateringEnquiryInput) => isDemoRestaurant(input.restaurant)
    ? later(demoCreateCateringEnquiry(input as never) as CateringEnquiry)
    : planned("/menu/api/catering/enquiries/", () => http.post<CateringEnquiry>("/menu/api/catering/enquiries/", input, customerAuth())),
  get: (id: number) => isDemoCateringEnquiry(id)
    ? later(demoGetCateringEnquiry(id) as CateringEnquiry)
    : planned("/menu/api/catering/enquiries/{id}/", () => http.get<CateringEnquiry>(`/menu/api/catering/enquiries/${id}/`, customerAuth())),
};
