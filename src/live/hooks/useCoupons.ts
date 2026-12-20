import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { couponsApi, type Coupon } from "@live/lib/api/coupons";

const KEYS = { all: ["coupons"] as const };

export function useCoupons() {
  return useQuery<Coupon[]>({ queryKey: KEYS.all, queryFn: couponsApi.list });
}
export function useSaveCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id?: string | number; payload: Partial<Coupon> }) =>
      v.id ? couponsApi.update(v.id, v.payload) : couponsApi.create(v.payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
export function useDeleteCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string | number) => couponsApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
export function useValidateCoupon() {
  return useMutation({
    mutationFn: (v: { code: string; order_amount: number; restaurant_id?: string | number }) =>
      couponsApi.validate(v.code, v.order_amount, v.restaurant_id),
  });
}
