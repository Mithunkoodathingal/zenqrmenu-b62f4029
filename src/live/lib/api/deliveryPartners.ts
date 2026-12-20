// Delivery partners — Django restaurant/urls_extra.py (views/features.py).
//   GET/POST  /api/delivery-partners/
//   GET/PATCH/DELETE /api/delivery-partners/{id}/
//   POST /api/delivery-partners/{id}/availability/   { is_available }
//   POST /api/delivery-partners/{id}/location/       { latitude, longitude }
//   POST /api/orders/{order_id}/assign-partner/      { delivery_partner }
//   POST /api/orders/{order_id}/unassign-partner/
// Responses are wrapped: { success, delivery_partners: [...] } / { success, delivery_partner }.
import { apiClient } from "@live/lib/apiClient";
import { resolveMediaUrl } from "@live/api/client";
import type { DeliveryPartner } from "@live/components/common/DeliveryPartnerCard";

const P = {
  list: "/api/delivery-partners/",
  detail: (id: string | number) => `/api/delivery-partners/${id}/`,
  location: (id: string | number) => `/api/delivery-partners/${id}/location/`,
  availability: (id: string | number) => `/api/delivery-partners/${id}/availability/`,
  assign: (orderId: string | number) => `/api/orders/${orderId}/assign-partner/`,
  unassign: (orderId: string | number) => `/api/orders/${orderId}/unassign-partner/`,
};

export const VEHICLE_TYPES = ["bike", "scooter", "cycle", "car"] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];

/** Form shape used by the Add/Edit dialog — mirrors backend field names. */
export interface PartnerFormInput {
  first_name: string;
  last_name?: string;
  phone: string;
  email?: string;
  vehicle_type?: VehicleType;
  vehicle_number?: string;
  /** New photo to upload (sent as multipart `profile_photo`). */
  photo?: File | null;
  /** Branch the rider delivers for. */
  branch?: string;
  /** Write-only 4-digit PIN the rider signs in with (phone number + PIN). */
  pin?: string;
}

interface RawPartner {
  id: number;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  phone?: string;
  email?: string;
  vehicle_type?: string;
  vehicle_number?: string;
  is_active?: boolean;
  is_available?: boolean;
  latitude?: number | string | null;
  longitude?: number | string | null;
  last_location_update?: string | null;
  profile_photo?: string | null;
  photo?: string | null;
  active_orders?: string[];
  branch_id?: number | null;
  branch_name?: string | null;
  has_pin?: boolean;
}

export function mapPartner(r: RawPartner): DeliveryPartner & { raw: RawPartner } {
  const name = r.full_name || [r.first_name, r.last_name].filter(Boolean).join(" ");
  const vehicle = [r.vehicle_type, r.vehicle_number].filter(Boolean).join(" · ");
  const lat = r.latitude != null ? Number(r.latitude) : null;
  const lng = r.longitude != null ? Number(r.longitude) : null;
  return {
    id: r.id,
    name,
    phone: r.phone,
    photoUrl: resolveMediaUrl(r.profile_photo ?? r.photo ?? null),
    vehicle,
    available: !!r.is_available && r.is_active !== false,
    status: r.is_active === false ? "offline" : r.active_orders?.length ? "busy" : r.is_available ? "online" : "offline",
    currentOrderNumber: r.active_orders?.[0] ?? null,
    location: lat != null && lng != null ? { latitude: lat, longitude: lng } : null,
    raw: r,
  };
}

/** Converts a form into the exact JSON body the Django view reads. */
/** JSON body normally; multipart when a photo is attached. */
export function toPartnerRequest(f: PartnerFormInput): Record<string, string> | FormData {
  const body = toPartnerPayload(f);
  if (!f.photo) return body;
  const fd = new FormData();
  Object.entries(body).forEach(([k, v]) => fd.append(k, v));
  fd.append("profile_photo", f.photo);
  return fd;
}

export function toPartnerPayload(f: PartnerFormInput) {
  const body: Record<string, string> = {
    first_name: f.first_name.trim(),
    last_name: (f.last_name ?? "").trim(),
    phone: f.phone.trim(),
  };
  if (f.email?.trim()) body.email = f.email.trim();
  if (f.vehicle_type) body.vehicle_type = f.vehicle_type;
  if (f.vehicle_number?.trim()) body.vehicle_number = f.vehicle_number.trim().toUpperCase();
  if (f.branch) body.branch = f.branch;
  if (f.pin) body.pin = f.pin;
  return body;
}

/** Splits "Ravi Kumar Das" → first "Ravi", last "Kumar Das". */
export function splitName(full: string) {
  const parts = full.trim().split(/\s+/);
  return { first_name: parts[0] ?? "", last_name: parts.slice(1).join(" ") };
}

export const deliveryPartnersApi = {
  list: async () => {
    const res = await apiClient.get<{ delivery_partners?: RawPartner[] } | RawPartner[]>(P.list);
    const rows = Array.isArray(res) ? res : res?.delivery_partners ?? [];
    return rows.map(mapPartner);
  },
  get: async (id: string | number) => {
    const res = await apiClient.get<{ delivery_partner: RawPartner }>(P.detail(id));
    return mapPartner(res.delivery_partner);
  },
  create: async (f: PartnerFormInput) => {
    const body = toPartnerRequest(f);
    const res = await apiClient.post<{ delivery_partner: RawPartner }>(P.list, body, { form: body instanceof FormData });
    return mapPartner(res.delivery_partner);
  },
  update: async (id: string | number, f: PartnerFormInput) => {
    const body = toPartnerRequest(f);
    const res = await apiClient.patch<{ delivery_partner: RawPartner }>(P.detail(id), body, { form: body instanceof FormData });
    return mapPartner(res.delivery_partner);
  },
  remove: (id: string | number) => apiClient.delete<void>(P.detail(id)),
  updateLocation: (id: string | number, coords: { latitude: number; longitude: number }) =>
    apiClient.post(P.location(id), coords),
  /** No GET location route on the server — read lat/lng from the partner detail. */
  latestLocation: async (id: string | number) => {
    const res = await apiClient.get<{ delivery_partner: RawPartner }>(P.detail(id));
    const r = res.delivery_partner;
    return {
      latitude: Number(r.latitude ?? 0),
      longitude: Number(r.longitude ?? 0),
      updated_at: r.last_location_update ?? "",
    };
  },
  setAvailability: (id: string | number, available: boolean) =>
    apiClient.post(P.availability(id), { is_available: available }),
  assignOrder: (orderId: string | number, partnerId: string | number) =>
    apiClient.post(P.assign(orderId), { delivery_partner: partnerId }),
  unassignOrder: (orderId: string | number) => apiClient.post(P.unassign(orderId)),
};
