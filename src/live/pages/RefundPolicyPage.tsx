import { useTranslation } from "react-i18next";
import SEO from "@live/components/SEO";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import ScrollToTop from "@live/components/ScrollToTop";

const RefundPolicyPage = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="Refund Policy — OrbitDine"
        description="Learn about OrbitDine's refund policy, including subscription payments, duplicate charges, and service unavailability."
        canonical="/refund-policy"
      />
      <Navbar />
      <main className="flex-1 py-16">
        <article className="container max-w-3xl">
          <h1 className="text-4xl font-extrabold font-heading mb-2">{t("pages.refund.title")}</h1>
          <p className="text-sm text-muted-foreground mb-8">{t("pages.refund.updated")}</p>
          <p className="text-muted-foreground mb-8">{t("pages.refund.intro")}</p>

          {(["s1", "s2", "s3", "s4"] as const).map((k) => (
            <div key={k}>
              <h2 className="text-xl font-bold mt-8 mb-3">{t(`pages.refund.${k}T`)}</h2>
              <p className="text-muted-foreground">{t(`pages.refund.${k}B`)}</p>
            </div>
          ))}

          <h2 className="text-xl font-bold mt-8 mb-3">{t("pages.refund.s5T")}</h2>
          <p className="text-muted-foreground">
            {t("pages.refund.s5B")}{" "}
            <a href="mailto:hello@orbitdine.com" className="text-primary hover:underline">hello@orbitdine.com</a>.
          </p>
        </article>
      </main>
      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default RefundPolicyPage;
