import { apiClient } from "@/lib/apiClient";
import type { DeliveryPartner } from "@/components/common/DeliveryPartnerCard";

// TODO(backend-contract)
const P = {
  list:     "/menu/api/delivery-partners/",
  detail:   (id: string | number) => `/menu/api/delivery-partners/${id}/`,
  location: (id: string | number) => `/menu/api/delivery-partners/${id}/location/`,
  assign:   (id: string | number) => `/menu/api/delivery-partners/${id}/assign/`,
  availability: (id: string | number) => `/menu/api/delivery-partners/${id}/availability/`,
};

export const deliveryPartnersApi = {
  list: () => apiClient.get<DeliveryPartner[]>(P.list),
  get: (id: string | number) => apiClient.get<DeliveryPartner>(P.detail(id)),
  create: (payload: Partial<DeliveryPartner>) => apiClient.post<DeliveryPartner>(P.list, payload),
  update: (id: string | number, payload: Partial<DeliveryPartner>) =>
    apiClient.patch<DeliveryPartner>(P.detail(id), payload),
  remove: (id: string | number) => apiClient.delete<void>(P.detail(id)),
  updateLocation: (id: string | number, coords: { latitude: number; longitude: number }) =>
    apiClient.post(P.location(id), coords),
  latestLocation: (id: string | number) =>
    apiClient.get<{ latitude: number; longitude: number; updated_at: string }>(P.location(id)),
  assignOrder: (id: string | number, orderId: string | number) =>
    apiClient.post(P.assign(id), { order_id: orderId }),
  setAvailability: (id: string | number, available: boolean) =>
    apiClient.post(P.availability(id), { available }),
};
