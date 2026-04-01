import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Check, Loader2, Crown, Zap, Building2, Star, ArrowRight, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { fetchPlans, createSubscription, verifyPayment, normalizePlan, type Plan } from "@/lib/api";
import { loadRazorpayScript, openRazorpayCheckout } from "@/lib/razorpay";

const iconMap: Record<string, React.ElementType> = {
  Free: Zap,
  Basic: Star,
  Standard: Crown,
  Pro: Crown,
  Enterprise: Building2,
};

const fallbackPlans: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    period: "/month",
    features: ["1 Restaurant", "Up to 20 menu items", "5 QR codes", "Basic analytics"],
  },
  {
    id: "pro",
    name: "Pro",
    price: 499,
    period: "/month",
    features: [
      "Unlimited restaurants",
      "Unlimited menu items",
      "Unlimited QR codes",
      "Advanced analytics",
      "Custom branding",
      "Priority support",
    ],
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 0,
    period: "",
    features: [
      "Everything in Pro",
      "Multi-location support",
      "API access",
      "Dedicated account manager",
      "SLA guarantee",
    ],
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as const },
  }),
};

const PricingPage = () => {
  const [plans, setPlans] = useState<Plan[]>(fallbackPlans);
  const [loading, setLoading] = useState(true);
  const [payingPlanId, setPayingPlanId] = useState<string | number | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    fetchPlans()
      .then((data) => {
        if (data && data.length > 0) setPlans(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const normalizedPlans = useMemo(() => plans.map(normalizePlan), [plans]);

  const handleSubscribe = async (plan: Plan) => {
    if (plan.name === "Free") {
      navigate("/register");
      return;
    }
    if (plan.name === "Enterprise" && plan.price === 0) {
      window.location.href = "mailto:hello@zenqrmenu.com?subject=Enterprise%20Plan%20Inquiry";
      return;
    }

    setPayingPlanId(plan.id);

    try {
      const order = await createSubscription(plan.id);

      if (order.free) {
        toast({ title: "Success!", description: "Free plan activated successfully." });
        navigate("/payment-success");
        setPayingPlanId(null);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast({ title: "Error", description: "Failed to load payment gateway. Please try again.", variant: "destructive" });
        setPayingPlanId(null);
        return;
      }

      openRazorpayCheckout(order, {
        onSuccess: async (response) => {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            navigate("/payment-success");
          } catch {
            navigate("/payment-failure");
          }
        },
        onFailure: () => {
          toast({ title: "Payment Cancelled", description: "You cancelled the payment. No charges were made.", variant: "destructive" });
          setPayingPlanId(null);
        },
      });
    } catch {
      toast({ title: "Error", description: "Could not initiate payment. Please try again.", variant: "destructive" });
    } finally {
      setPayingPlanId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-24 pb-8 lg:pt-32 lg:pb-12">
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/3 rounded-full blur-3xl" />

          <div className="container relative">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={0}
              className="text-center max-w-3xl mx-auto"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6"
              >
                <Zap className="h-4 w-4" />
                Choose your plan
              </motion.div>
              <h1 className="text-4xl md:text-6xl font-extrabold font-heading tracking-tight leading-tight">
                Simple, <span className="text-gradient">Transparent</span> Pricing
              </h1>
              <p className="mt-5 text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                Start free and scale as your restaurant grows. No hidden fees, no surprises — cancel anytime.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Plans Grid */}
        <section className="relative pb-20 lg:pb-28 -mt-4">
          <div className="container">
            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : (
              <div className={`grid gap-6 max-w-6xl mx-auto ${normalizedPlans.length === 4 ? 'md:grid-cols-2 xl:grid-cols-4' : 'md:grid-cols-3'}`}>
                {normalizedPlans.map((plan, i) => {
                  const Icon = iconMap[plan.name] || Zap;
                  const isPaying = payingPlanId === plan.id;
                  const isPopular = plan.popular;

                  return (
                    <motion.div
                      key={plan.id}
                      initial="hidden"
                      animate="visible"
                      variants={fadeUp}
                      custom={i + 1}
                      className="relative"
                    >
                      {isPopular && (
                        <div className="absolute -top-4 left-0 right-0 flex justify-center z-10">
                          <span className="gradient-primary text-primary-foreground text-xs font-bold px-6 py-1.5 rounded-full shadow-lg shadow-primary/25">
                            ✨ Most Popular
                          </span>
                        </div>
                      )}

                      <div
                        className={`relative rounded-2xl p-[1px] h-full transition-all duration-300 ${
                          isPopular
                            ? "bg-gradient-to-b from-primary via-primary/50 to-primary/20 shadow-elevated"
                            : "bg-border hover:bg-primary/30"
                        }`}
                      >
                        <div className={`rounded-[calc(1rem-1px)] p-7 flex flex-col h-full bg-card ${
                          isPopular ? "pt-10" : ""
                        }`}>
                          {/* Plan Header */}
                          <div className="flex items-center gap-3 mb-5">
                            <div className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${
                              isPopular
                                ? "gradient-primary shadow-lg shadow-primary/25"
                                : "bg-accent"
                            }`}>
                              <Icon className={`h-5 w-5 ${isPopular ? "text-primary-foreground" : "text-accent-foreground"}`} />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-foreground">{plan.name}</h3>
                              {plan.table_limit && (
                                <p className="text-xs text-muted-foreground">
                                  Up to {plan.table_limit} {plan.table_limit === 1 ? "table" : "tables"}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Price */}
                          <div className="mb-6">
                            {plan.price > 0 ? (
                              <div className="flex items-baseline gap-1">
                                <span className="text-4xl font-extrabold text-foreground">₹{plan.price}</span>
                                <span className="text-muted-foreground text-sm font-medium">{plan.period}</span>
                              </div>
                            ) : plan.name === "Enterprise" && plan.price === 0 ? (
                              <div className="flex items-baseline gap-1">
                                <span className="text-4xl font-extrabold text-foreground">Custom</span>
                              </div>
                            ) : (
                              <div className="flex items-baseline gap-1">
                                <span className="text-4xl font-extrabold text-foreground">Free</span>
                                <span className="text-muted-foreground text-sm font-medium">forever</span>
                              </div>
                            )}
                          </div>

                          {/* Divider */}
                          <div className="h-px bg-border mb-6" />

                          {/* Features */}
                          <ul className="space-y-3.5 mb-8 flex-1">
                            {plan.features.map((f) => (
                              <li key={f} className="flex items-start gap-3 text-sm">
                                <div className={`flex h-5 w-5 items-center justify-center rounded-full shrink-0 mt-0.5 ${
                                  isPopular ? "bg-primary/15" : "bg-accent"
                                }`}>
                                  <Check className={`h-3 w-3 ${isPopular ? "text-primary" : "text-accent-foreground"}`} />
                                </div>
                                <span className="text-muted-foreground leading-snug">{f}</span>
                              </li>
                            ))}
                          </ul>

                          {/* CTA Button */}
                          <Button
                            variant={isPopular ? "hero" : "outline"}
                            size="lg"
                            className={`w-full group font-semibold ${
                              isPopular
                                ? "shadow-lg shadow-primary/20"
                                : "hover:bg-accent hover:text-accent-foreground"
                            }`}
                            onClick={() => handleSubscribe(plan)}
                            disabled={isPaying}
                          >
                            {isPaying ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                Processing...
                              </>
                            ) : (
                              <>
                                {plan.name === "Free"
                                  ? "Get Started Free"
                                  : plan.name === "Enterprise" && plan.price === 0
                                  ? "Contact Sales"
                                  : "Subscribe Now"}
                                <ArrowRight className="h-4 w-4 ml-2 transition-transform group-hover:translate-x-1" />
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Trust Badges */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={0}
              className="mt-16 flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground"
            >
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span>Secured by Razorpay</span>
              </div>
              <div className="h-4 w-px bg-border hidden sm:block" />
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                <span>Cancel anytime</span>
              </div>
              <div className="h-4 w-px bg-border hidden sm:block" />
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                <span>Instant activation</span>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default PricingPage;
