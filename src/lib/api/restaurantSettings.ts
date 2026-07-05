import { apiClient } from "@/lib/apiClient";
import type { WorkingHours } from "@/lib/workingHours";

// Restaurant misc settings (working hours, notification prefs).
// Full profile still lives in `restaurantApi.ts`.
// TODO(backend-contract)
const P = {
  workingHours: "/menu/api/restaurant/working-hours/",
  settings:     "/menu/api/restaurant/settings/",
};

export const restaurantSettingsApi = {
  getWorkingHours: () => apiClient.get<WorkingHours>(P.workingHours),
  saveWorkingHours: (payload: WorkingHours) => apiClient.put<WorkingHours>(P.workingHours, payload),

  getSettings: () => apiClient.get<Record<string, unknown>>(P.settings),
  saveSettings: (payload: Record<string, unknown>) => apiClient.put<Record<string, unknown>>(P.settings, payload),
};
