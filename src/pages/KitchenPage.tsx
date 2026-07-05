import KitchenBoard from "@/components/kitchen/KitchenBoard";
import SEO from "@/components/SEO";

export default function KitchenPage() {
  return (
    <div className="min-h-dvh bg-background p-4 lg:p-8">
      <SEO title="Kitchen Display" description="Live kitchen order board." noindex />
      <KitchenBoard />
    </div>
  );
}
