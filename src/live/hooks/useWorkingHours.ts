import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { restaurantSettingsApi } from "@live/lib/api/restaurantSettings";
import { DEFAULT_WORKING_HOURS, type WorkingHours } from "@live/lib/workingHours";

export const WORKING_HOURS_KEY = ["workingHours"] as const;

export function useWorkingHours() {
  return useQuery<WorkingHours, Error>({
    queryKey: WORKING_HOURS_KEY,
    queryFn: async () => {
      try {
        return await restaurantSettingsApi.getWorkingHours();
      } catch (e) {
        if ((e as Error).message === "LOGIN_REQUIRED") throw e;
        return DEFAULT_WORKING_HOURS;
      }
    },
    retry: false,
    staleTime: 60_000,
  });
}

export function useSaveWorkingHours() {
  const qc = useQueryClient();
  return useMutation<WorkingHours, Error, WorkingHours>({
    mutationFn: restaurantSettingsApi.saveWorkingHours,
    onSuccess: (data) => qc.setQueryData(WORKING_HOURS_KEY, data),
  });
}
