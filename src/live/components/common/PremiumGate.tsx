import { ReactNode, useState } from "react";
import { Crown, Lock, Sparkles } from "lucide-react";
import { Link } from "@live/router-compat";
import { Button } from "@live/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@live/components/ui/dialog";
import { usePremium } from "@live/hooks/usePremium";

interface PremiumGateProps {
  feature: string;
  description?: string;
  children: ReactNode;
  /** When true, render children but disabled + open upgrade dialog on interaction. */
  softLock?: boolean;
}

export function PremiumGate({ feature, description, children, softLock }: PremiumGateProps) {
  const { isPremium, isLoading } = usePremium();
  const [open, setOpen] = useState(false);

  if (isLoading || isPremium) return <>{children}</>;

  if (softLock) {
    return (
      <>
        <div
          className="relative"
          onClickCapture={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }}
        >
          <div className="pointer-events-none opacity-60">{children}</div>
          <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            <Crown className="h-3 w-3" /> Premium
          </div>
        </div>
        <UpgradeDialog feature={feature} description={description} open={open} onOpenChange={setOpen} />
      </>
    );
  }

  return (
    <div className="rounded-lg border border-dashed p-6 text-center bg-muted/30">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-3">
        <Lock className="h-5 w-5 text-primary" />
      </div>
      <h3 className="font-semibold text-foreground mb-1">{feature} is a Premium feature</h3>
      {description && <p className="text-sm text-muted-foreground mb-4">{description}</p>}
      <Button asChild variant="hero" size="sm">
        <Link to="/pricing">
          <Sparkles className="h-4 w-4 mr-1" /> Upgrade Now
        </Link>
      </Button>
    </div>
  );
}

export function UpgradeDialog({
  feature,
  description,
  open,
  onOpenChange,
}: {
  feature: string;
  description?: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-primary" />
            Upgrade to unlock {feature}
          </DialogTitle>
          <DialogDescription>
            {description ??
              "This feature is available on paid plans. Upgrade to enable Delivery, Pickup, Online Payments and more."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Not now</Button>
          <Button asChild variant="hero">
            <Link to="/pricing">
              <Sparkles className="h-4 w-4 mr-1" /> See Plans
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
