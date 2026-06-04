import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";

const RefundPolicyPage = () => (
  <div className="min-h-screen flex flex-col">
    <SEO
      title="Refund Policy — ZenQR Menu"
      description="Learn about ZenQR Menu's refund policy, including subscription payments, duplicate charges, and service unavailability."
      canonical="/refund-policy"
    />
    <Navbar />
    <main className="flex-1 py-16">
      <article className="container max-w-3xl">
        <h1 className="text-4xl font-extrabold font-heading mb-2">Refund Policy</h1>
        <p className="text-sm text-muted-foreground mb-8">Last updated: May 2026</p>

        <p className="text-muted-foreground mb-8">
          At ZenQR Menu, we strive to provide reliable digital menu and restaurant management services.
          This Refund Policy outlines the circumstances under which refunds may be granted.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-3">1. Subscription Payments</h2>
        <p className="text-muted-foreground">
          All subscription fees paid for ZenQR Menu plans are generally non-refundable once the subscription has been activated.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-3">2. Duplicate Payments</h2>
        <p className="text-muted-foreground">
          If you are charged multiple times for the same subscription due to a technical error, the duplicate payment will be refunded after verification.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-3">3. Service Unavailability</h2>
        <p className="text-muted-foreground">
          In the event of prolonged service unavailability caused solely by ZenQR Menu, you may contact our support team for review and possible compensation or refund.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-3">4. Cancellation of Subscription</h2>
        <p className="text-muted-foreground">
          Cancelling a subscription will prevent future renewals but will not automatically result in a refund for the current billing period.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-3">5. Contact Us</h2>
        <p className="text-muted-foreground">
          For refund-related queries, please email us at{" "}
          <a href="mailto:hello@zenqrmenu.com" className="text-primary hover:underline">hello@zenqrmenu.com</a>.
        </p>
      </article>
    </main>
    <ScrollToTop />
    <Footer />
  </div>
);

export default RefundPolicyPage;
