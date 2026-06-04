import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";

const CancellationPolicyPage = () => (
  <div className="min-h-screen flex flex-col">
    <SEO
      title="Cancellation Policy — ZenQR Menu"
      description="Learn how to cancel your ZenQR Menu subscription and what happens when you cancel."
      canonical="/cancellation-policy"
    />
    <Navbar />
    <main className="flex-1 py-16">
      <article className="container max-w-3xl">
        <h1 className="text-4xl font-extrabold font-heading mb-2">Cancellation Policy</h1>
        <p className="text-sm text-muted-foreground mb-8">Last updated: May 2026</p>

        <p className="text-muted-foreground mb-8">
          This Cancellation Policy explains how you may cancel your ZenQR Menu subscription and what to expect after cancellation.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-3">1. Subscription Cancellation</h2>
        <p className="text-muted-foreground">
          You may cancel your subscription at any time through your account dashboard or by contacting our support team.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-3">2. Effect of Cancellation</h2>
        <p className="text-muted-foreground">
          Upon cancellation:
        </p>
        <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
          <li>No future billing will occur.</li>
          <li>Existing subscription benefits remain active until the end of the current billing cycle.</li>
          <li>Access to premium features will expire after the subscription period ends.</li>
        </ul>

        <h2 className="text-xl font-bold mt-8 mb-3">3. No Partial Refunds</h2>
        <p className="text-muted-foreground">
          ZenQR Menu does not provide partial refunds for unused portions of subscription periods unless required by law.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-3">4. Contact Information</h2>
        <p className="text-muted-foreground">
          For cancellation assistance, please email us at{" "}
          <a href="mailto:hello@zenqrmenu.com" className="text-primary hover:underline">hello@zenqrmenu.com</a>.
        </p>
      </article>
    </main>
    <ScrollToTop />
    <Footer />
  </div>
);

export default CancellationPolicyPage;
