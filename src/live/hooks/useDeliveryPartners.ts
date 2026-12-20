import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deliveryPartnersApi, type PartnerFormInput } from "@live/lib/api/deliveryPartners";
import type { DeliveryPartner } from "@live/components/common/DeliveryPartnerCard";

export const PARTNER_KEYS = {
  all: ["deliveryPartners"] as const,
  detail: (id: string | number) => ["deliveryPartner", id] as const,
  location: (id: string | number) => ["deliveryPartnerLocation", id] as const,
};

export function useDeliveryPartners() {
  return useQuery<DeliveryPartner[], Error>({
    queryKey: PARTNER_KEYS.all,
    queryFn: deliveryPartnersApi.list,
    retry: false,
  });
}

export function useDeliveryPartner(id: string | number | null) {
  return useQuery<DeliveryPartner, Error>({
    queryKey: id ? PARTNER_KEYS.detail(id) : ["deliveryPartner", "idle"],
    queryFn: () => deliveryPartnersApi.get(id!),
    enabled: !!id,
  });
}

/** Poll partner GPS. Later swappable to WebSocket without changing consumers. */
export function usePartnerLiveLocation(id: string | number | null, intervalMs = 10_000) {
  return useQuery({
    queryKey: id ? PARTNER_KEYS.location(id) : ["deliveryPartnerLocation", "idle"],
    queryFn: () => deliveryPartnersApi.latestLocation(id!),
    enabled: !!id,
    refetchInterval: intervalMs,
    refetchIntervalInBackground: false,
  });
}

export function useSaveDeliveryPartner() {
  const qc = useQueryClient();
  return useMutation<DeliveryPartner, Error, { id?: string | number; payload: PartnerFormInput }>({
    mutationFn: ({ id, payload }) =>
      id ? deliveryPartnersApi.update(id, payload) : deliveryPartnersApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: PARTNER_KEYS.all }),
  });
}

/** Uses the dedicated availability endpoint (PATCH on the partner ignores it). */
export function useSetPartnerAvailability() {
  const qc = useQueryClient();
  return useMutation<unknown, Error, { id: string | number; available: boolean }>({
    mutationFn: ({ id, available }) => deliveryPartnersApi.setAvailability(id, available),
    onSuccess: () => qc.invalidateQueries({ queryKey: PARTNER_KEYS.all }),
  });
}
