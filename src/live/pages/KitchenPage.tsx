import { FeatureGate } from "@live/components/subscription/FeatureGate";
import KitchenBoard from "@live/components/kitchen/KitchenBoard";
import SEO from "@live/components/SEO";

export default function KitchenPage() {
  return (
    <div className="min-h-dvh bg-background p-4 lg:p-8">
      <SEO title="Kitchen Display" description="Live kitchen order board." noindex />
      <FeatureGate feature="kitchen">
        <KitchenBoard />
      </FeatureGate>
    </div>
  );
}
