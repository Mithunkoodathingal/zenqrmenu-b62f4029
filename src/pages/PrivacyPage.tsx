import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const PrivacyPage = () => (
  <div className="min-h-screen flex flex-col">
    <SEO
      title="Privacy Policy — ZenQR Menu"
      description="Read the ZenQR Menu privacy policy: what data we collect, how we use it, and your rights."
      canonical="/privacy"
    />
    <Navbar />
    <main className="flex-1 py-16">
      <article className="container max-w-3xl prose prose-slate dark:prose-invert">
        <h1 className="text-4xl font-extrabold font-heading mb-2">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground mb-8">Last updated: May 2026</p>

        <h2 className="text-xl font-bold mt-8 mb-3">1. Information We Collect</h2>
        <p className="text-muted-foreground">We collect account details (name, email, restaurant info) and menu data you provide. We collect anonymous analytics on menu scans and views.</p>

        <h2 className="text-xl font-bold mt-8 mb-3">2. How We Use Your Data</h2>
        <p className="text-muted-foreground">To deliver the service, send transactional emails, process payments via Razorpay, and improve our product.</p>

        <h2 className="text-xl font-bold mt-8 mb-3">3. Data Sharing</h2>
        <p className="text-muted-foreground">We never sell your data. We share data only with processors required to run the service (hosting, payments, email).</p>

        <h2 className="text-xl font-bold mt-8 mb-3">4. Your Rights</h2>
        <p className="text-muted-foreground">You may request data export or account deletion any time at hello@zenqrmenu.com.</p>

        <h2 className="text-xl font-bold mt-8 mb-3">5. Contact</h2>
        <p className="text-muted-foreground">Questions? Email hello@zenqrmenu.com.</p>
      </article>
    </main>
    <Footer />
  </div>
);

export default PrivacyPage;
