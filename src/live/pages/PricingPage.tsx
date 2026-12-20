import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import SEO from "@live/components/SEO";
import PlanPicker from "@live/components/subscription/PlanPicker";
import { Button } from "@live/components/ui/button";
import { Link } from "@live/router-compat";
import { TRIAL } from "@live/lib/subscriptions/model";
export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="Starter, Growth & Pro Pricing — OrbitDine"
        description="Restaurant plans from ₹999/month. Annual billing includes two months free, with a 14-day Pro trial and no payment required."
        canonical="/pricing"
      />
      <Navbar />
      <main className="container py-10 lg:py-14 flex-1">
        <header className="mb-8 max-w-2xl">
          <p className="text-primary font-medium text-sm mb-2">Restaurant plans</p>
          <h1 className="font-heading text-4xl font-bold">OrbitDine subscriptions</h1>
          <p className="text-muted-foreground mt-3">
            Start with {TRIAL.days} days of Pro access. No payment required. One trial per
            restaurant.
          </p>
          <Button asChild variant="outline" className="mt-4">
            <Link to="/dashboard?tab=subscription">Open subscription workspace</Link>
          </Button>
        </header>
        <PlanPicker />
      </main>
      <Footer />
    </div>
  );
}
