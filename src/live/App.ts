import { QueryClient } from "@tanstack/react-query";

/** Shared browser-side query cache for the OrbitDine screens (cleared on sign-out). */
export const queryClient = new QueryClient();
