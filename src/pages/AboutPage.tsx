import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const AboutPage = () => (
  <div className="min-h-screen flex flex-col">
    <SEO
      title="About ZenQR Menu — Our Mission"
      description="ZenQR Menu helps restaurants go contactless with beautiful QR code menus. Learn about our mission, team, and what drives us."
      canonical="/about"
      keywords="about ZenQR Menu, digital menu company, QR menu team"
    />
    <Navbar />
    <main className="flex-1">
      <section className="gradient-hero py-20 lg:py-28">
        <div className="container max-w-3xl text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold font-heading">
            About <span className="text-gradient">ZenQR Menu</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            We're on a mission to modernize how restaurants present their menus — making dining contactless, fast, and beautiful for every guest.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container max-w-3xl space-y-8">
          <div>
            <h2 className="text-2xl font-bold mb-3">Our Story</h2>
            <p className="text-muted-foreground">
              ZenQR Menu was built to solve a simple problem: paper menus are expensive, slow to update, and unhygienic. We give restaurants a single dashboard to manage menus, generate QR codes per table, and update prices in real time.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-3">What We Believe</h2>
            <p className="text-muted-foreground">
              Great technology should be invisible. Diners scan, browse, and order — no apps, no logins, no friction. Restaurant owners get powerful tools without the complexity.
            </p>
          </div>
          <div className="text-center pt-4">
            <Link to="/register">
              <Button variant="hero" size="lg">Start Free Today</Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
    <Footer />
  </div>
);

export default AboutPage;
