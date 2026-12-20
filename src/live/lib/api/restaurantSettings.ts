import { apiClient } from "@live/lib/apiClient";
import { DEFAULT_WORKING_HOURS, normalizeWorkingHours, toServerWorkingHours, type WorkingHours } from "@live/lib/workingHours";

// Restaurant misc settings (working hours, notification prefs).
// Full profile still lives in `restaurantApi.ts`.
// TODO(backend-contract)
const P = {
  workingHours: "/menu/api/restaurant/working-hours/",
  settings:     "/menu/api/restaurant/settings/",
};

export const restaurantSettingsApi = {
  getWorkingHours: async (): Promise<WorkingHours> =>
    normalizeWorkingHours(await apiClient.get<unknown>(P.workingHours)) ?? DEFAULT_WORKING_HOURS,
  saveWorkingHours: async (payload: WorkingHours): Promise<WorkingHours> =>
    normalizeWorkingHours(await apiClient.put<unknown>(P.workingHours, toServerWorkingHours(payload))) ?? payload,

  getSettings: () => apiClient.get<Record<string, unknown>>(P.settings),
  saveSettings: (payload: Record<string, unknown>) => apiClient.put<Record<string, unknown>>(P.settings, payload),
};
