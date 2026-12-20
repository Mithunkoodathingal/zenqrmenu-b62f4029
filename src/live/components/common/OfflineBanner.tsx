import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "@live/hooks/useOnlineStatus";

/** Persistent top banner shown when the browser is offline. */
export function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <div className="fixed top-0 inset-x-0 z-[60] bg-yellow-500 text-yellow-950 text-sm px-4 py-2 flex items-center justify-center gap-2 shadow-md">
      <WifiOff className="h-4 w-4" />
      You're offline — actions will retry automatically when the connection is restored.
    </div>
  );
}
