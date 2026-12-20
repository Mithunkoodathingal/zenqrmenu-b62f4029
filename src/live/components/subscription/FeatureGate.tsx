import { useState, type ReactNode } from "react";
import { LockKeyhole } from "lucide-react";
import { useSubscriptionCenter } from "@live/hooks/useSubscriptionCenter";
import { FEATURES, REQUIRED, PLANS, hasFeature, type Feature } from "@live/lib/subscriptions/model";
import { Button } from "@live/components/ui/button";
import { Link } from "@live/router-compat";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@live/components/ui/dialog";
export function FeatureGate({ feature, children }: { feature: Feature; children: ReactNode }) {
  const { state, loading, error } = useSubscriptionCenter();
  const [open, setOpen] = useState(true);
  if (loading) return <p className="text-muted-foreground py-8">Checking your subscription…</p>;
  if (!state || error)
    return <p role="alert">Unable to check your subscription. Please try again.</p>;
  if (hasFeature(state, feature)) return <>{children}</>;
  const name = PLANS[REQUIRED[feature]].name;
  return (
    <section className="py-12 text-center space-y-4">
      <LockKeyhole className="mx-auto size-8 text-primary" />
      <h1 className="text-2xl font-heading font-bold">{FEATURES[feature]}</h1>
      <p className="text-muted-foreground">
        {state.status === "expired"
          ? "Your subscription has expired."
          : `${name} or higher is required.`}{" "}
        Your restaurant data is preserved.
      </p>
      <Button onClick={() => setOpen(true)}>View upgrade options</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg w-[calc(100%-2rem)]">
          <DialogHeader>
            <DialogTitle>Unlock {FEATURES[feature]}</DialogTitle>
            <DialogDescription>
              {name} includes {FEATURES[feature].toLowerCase()}.{" "}
              {state.status === "expired"
                ? "Renew your subscription to continue."
                : "Choose a plan to unlock this feature."}{" "}
              All existing data stays safe.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Not now
            </Button>
            <Button asChild>
              <Link to="/dashboard?tab=subscription">View plans</Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
