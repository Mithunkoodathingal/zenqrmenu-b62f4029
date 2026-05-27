import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { QrCode, Utensils, BarChart3, Smartphone, Palette, Shield, Zap, ChefHat, BellRing, Languages, CreditCard, Headset } from "lucide-react";

const features = [
  { icon: QrCode, title: "Custom QR Codes", desc: "Generate styled, branded QR codes per table or location." },
  { icon: Utensils, title: "Menu Management", desc: "Add categories, items, prices, and photos in real time." },
  { icon: Smartphone, title: "Mobile-First Menus", desc: "Beautiful, fast-loading menus optimized for any phone." },
  { icon: BarChart3, title: "Analytics", desc: "Track scans, views, and the most popular items." },
  { icon: Palette, title: "Brand Customization", desc: "Match your restaurant's colors, logo, and identity." },
  { icon: Shield, title: "Secure & Reliable", desc: "Enterprise-grade hosting with daily backups." },
  { icon: Zap, title: "Instant Updates", desc: "Change a price, and customers see it on the next scan." },
  { icon: ChefHat, title: "Real-Time Kitchen Workflow", desc: "Give your kitchen a live, organized view of every order — from received to ready." },
  { icon: BellRing, title: "Live Order Tracking", desc: "Keep diners engaged with an app-like experience that shows their order status in real time." },
  { icon: Languages, title: "Multi-Language Menus", desc: "Serve global diners with menus that adapt to their preferred language instantly." },
  { icon: CreditCard, title: "Seamless Payments", desc: "Accept secure online payments through Razorpay — UPI, cards, and wallets supported." },
  { icon: Headset, title: "Free Onboarding & Support", desc: "We set up your menu, QR codes, and branding for free — plus dedicated support whenever you need." },
];

const FeaturesPage = () => (
  <div className="min-h-screen flex flex-col">
    <SEO
      title="Features — ZenQR Menu Digital Restaurant Platform"
      description="Explore every feature of ZenQR Menu: QR generation, menu management, analytics, branding, and more — built for modern restaurants."
      canonical="/features"
      keywords="QR menu features, restaurant menu software, digital menu tools, QR code generator"
    />
    <Navbar />
    <main className="flex-1">
      <section className="gradient-hero py-20 lg:py-28">
        <div className="container max-w-3xl text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold font-heading">
            Everything Your <span className="text-gradient">Restaurant Needs</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            A complete digital menu platform — from QR generation to analytics — in one easy dashboard.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="rounded-xl border bg-card p-6 shadow-card hover:shadow-elevated transition-shadow">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent mb-4">
                  <f.icon className="h-6 w-6 text-accent-foreground" />
                </div>
                <h2 className="font-semibold text-lg mb-2">{f.title}</h2>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
    <Footer />
  </div>
);

export default FeaturesPage;
