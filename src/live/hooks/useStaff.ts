import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { staffApi, type ShiftStatus, type StaffMember } from "@live/lib/api/staff";

const KEYS = { all: ["staff"] as const, activity: ["staffActivity"] as const };

export function useStaff() {
  return useQuery<StaffMember[]>({ queryKey: KEYS.all, queryFn: staffApi.list });
}
export function useSaveStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id?: string | number; payload: Partial<StaffMember> }) =>
      v.id ? staffApi.update(v.id, v.payload) : staffApi.create(v.payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
export function useDeleteStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string | number) => staffApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
export function useSetShift() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string | number; status: ShiftStatus }) =>
      staffApi.setShift(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: KEYS.activity });
    },
  });
}
export function useStaffActivity(staffId?: string | number) {
  return useQuery({
    queryKey: [...KEYS.activity, staffId ?? "all"],
    queryFn: () => staffApi.activity(staffId ? { staff_id: staffId } : undefined),
  });
}
