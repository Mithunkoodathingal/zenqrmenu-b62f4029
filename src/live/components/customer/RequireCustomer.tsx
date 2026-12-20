import { Link, useLocation } from "@live/router-compat";
import { LogIn } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { customerSession } from "@live/lib/api/planned";

/** Pickup and delivery need a signed-in customer (dine-in guests don't). */
export function RequireCustomer({ what, children }: { what: string; children: React.ReactNode }) {
  const loc = useLocation();
  if (customerSession.get()) return <>{children}</>;
  const next = encodeURIComponent(loc.pathname + loc.search);
  return (
    <Card className="p-6 max-w-md mx-auto text-center space-y-3">
      <LogIn className="h-8 w-8 text-primary mx-auto" />
      <h2 className="text-lg font-semibold">Sign in to order {what}</h2>
      <p className="text-sm text-muted-foreground">
        We'll email you a code — no password needed. Dine-in at the table works without signing in.
      </p>
      <Button asChild className="w-full"><Link to={`/account/login?next=${next}`}>Sign in or create account</Link></Button>
    </Card>
  );
}
