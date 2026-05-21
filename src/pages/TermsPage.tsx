import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const TermsPage = () => (
  <div className="min-h-screen flex flex-col">
    <SEO
      title="Terms of Service — ZenQR Menu"
      description="The terms governing your use of ZenQR Menu, including subscriptions, refunds, and acceptable use."
      canonical="/terms"
    />
    <Navbar />
    <main className="flex-1 py-16">
      <article className="container max-w-3xl">
        <h1 className="text-4xl font-extrabold font-heading mb-2">Terms of Service</h1>
        <p className="text-sm text-muted-foreground mb-8">Last updated: May 2026</p>

        <h2 className="text-xl font-bold mt-8 mb-3">1. Acceptance</h2>
        <p className="text-muted-foreground">By using ZenQR Menu, you agree to these terms.</p>

        <h2 className="text-xl font-bold mt-8 mb-3">2. Subscriptions</h2>
        <p className="text-muted-foreground">Paid plans renew monthly via Razorpay. Cancel any time from your dashboard.</p>

        <h2 className="text-xl font-bold mt-8 mb-3">3. Acceptable Use</h2>
        <p className="text-muted-foreground">Don't use the service for unlawful content or attempt to disrupt the platform.</p>

        <h2 className="text-xl font-bold mt-8 mb-3">4. Refunds</h2>
        <p className="text-muted-foreground">Refund requests within 7 days of a charge are reviewed case-by-case.</p>

        <h2 className="text-xl font-bold mt-8 mb-3">5. Liability</h2>
        <p className="text-muted-foreground">Service is provided "as is". We're not liable for indirect damages.</p>

        <h2 className="text-xl font-bold mt-8 mb-3">6. Contact</h2>
        <p className="text-muted-foreground">For questions, email hello@zenqrmenu.com.</p>
      </article>
    </main>
    <Footer />
  </div>
);

export default TermsPage;
