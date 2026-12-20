import { useTranslation } from "react-i18next";
import SEO from "@live/components/SEO";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import { QrCode, Utensils, BarChart3, Smartphone, Palette, Shield, Zap, ChefHat, BellRing, Languages, CreditCard, Headset } from "lucide-react";

const FEATURES = [
  { key: "qr", icon: QrCode },
  { key: "menuMgmt", icon: Utensils },
  { key: "mobile", icon: Smartphone },
  { key: "analytics", icon: BarChart3 },
  { key: "brand", icon: Palette },
  { key: "secure", icon: Shield },
  { key: "instant", icon: Zap },
  { key: "kitchen", icon: ChefHat },
  { key: "tracking", icon: BellRing },
  { key: "multi", icon: Languages },
  { key: "payments", icon: CreditCard },
  { key: "support", icon: Headset },
] as const;

const FeaturesPage = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="Features — OrbitDine Digital Restaurant Platform"
        description="Explore every feature of OrbitDine: QR generation, menu management, analytics, branding, and more — built for modern restaurants."
        canonical="/features"
        keywords="QR menu features, restaurant menu software, digital menu tools, QR code generator"
      />
      <Navbar />
      <main className="flex-1">
        <section className="gradient-hero py-20 lg:py-28">
          <div className="container max-w-3xl text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold font-heading">
              {t("pages.features.title1")} <span className="text-gradient">{t("pages.features.title2")}</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">{t("pages.features.sub")}</p>
          </div>
        </section>

        <section className="py-16">
          <div className="container">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FEATURES.map((f) => (
                <div key={f.key} className="rounded-xl border bg-card p-6 shadow-card hover:shadow-elevated transition-shadow">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent mb-4">
                    <f.icon className="h-6 w-6 text-accent-foreground" />
                  </div>
                  <h2 className="font-semibold text-lg mb-2">{t(`pages.features.items.${f.key}.t`)}</h2>
                  <p className="text-sm text-muted-foreground">{t(`pages.features.items.${f.key}.d`)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default FeaturesPage;
