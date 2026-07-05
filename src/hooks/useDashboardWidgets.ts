import { useQuery } from "@tanstack/react-query";
import { dashboardWidgetsApi } from "@/lib/api/dashboardWidgets";

export function useDashboardWidgets(pollingMs = 30_000) {
  return useQuery({
    queryKey: ["dashboardWidgets"],
    queryFn: dashboardWidgetsApi.get,
    refetchInterval: pollingMs,
    retry: false,
  });
}
