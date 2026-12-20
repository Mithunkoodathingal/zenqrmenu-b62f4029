/** Browser-only shell for the ported OrbitDine app: language, theme, demo server and shared providers. */
import type { ReactNode } from "react";
import "./i18n";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@live/App";
import { ThemeProvider } from "@live/components/ThemeProvider";
import { TooltipProvider } from "@live/components/ui/tooltip";
import { Toaster } from "@live/components/ui/toaster";
import { Toaster as Sonner } from "@live/components/ui/sonner";
import { CartProvider } from "@live/context/CartContext";
import { BranchProvider } from "@live/context/BranchContext";
import { OfflineBanner } from "@live/components/common/OfflineBanner";
import RouteScrollReset from "@live/components/RouteScrollReset";
import { installOwnerDemo } from "@live/lib/demo/owner/install";
import { loadRuntimeConfig, DEMO_FORCED } from "@live/lib/runtimeConfig";

// Demo mode is decided synchronously, so the demo server is in place before any page requests data.
const ready = loadRuntimeConfig().then((cfg) => { if (cfg.demo_mode_enabled) installOwnerDemo(); });
if (DEMO_FORCED) installOwnerDemo();
void ready;

export default function LiveRoot({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <CartProvider>
          <BranchProvider>
            <RouteScrollReset />
            <OfflineBanner />
            {children}
          </BranchProvider>
        </CartProvider>
      </TooltipProvider>
    </ThemeProvider>
    </QueryClientProvider>
  );
}
