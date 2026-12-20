import { ServerCog } from "lucide-react";
import { Card } from "@live/components/ui/card";

/** Honest state for screens whose server endpoint isn't deployed yet. */
export function ServerPending({ feature, endpoint }: { feature: string; endpoint?: string }) {
  return (
    <Card className="p-6 text-center space-y-2 border-dashed">
      <ServerCog className="h-9 w-9 mx-auto text-primary" />
      <p className="font-semibold">{feature}: not available on the server yet</p>
      <p className="text-sm text-muted-foreground">
        This screen is ready and will start working as soon as the restaurant server is updated.
      </p>
      {endpoint && <p className="text-xs font-mono text-muted-foreground">{endpoint}</p>}
    </Card>
  );
}
