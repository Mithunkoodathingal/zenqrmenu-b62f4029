import { useTranslation } from "react-i18next";
import SEO from "@live/components/SEO";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import ScrollToTop from "@live/components/ScrollToTop";

const CancellationPolicyPage = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="Cancellation Policy — OrbitDine"
        description="Learn how to cancel your OrbitDine subscription and what happens when you cancel."
        canonical="/cancellation-policy"
      />
      <Navbar />
      <main className="flex-1 py-16">
        <article className="container max-w-3xl">
          <h1 className="text-4xl font-extrabold font-heading mb-2">{t("pages.cancellation.title")}</h1>
          <p className="text-sm text-muted-foreground mb-8">{t("pages.cancellation.updated")}</p>
          <p className="text-muted-foreground mb-8">{t("pages.cancellation.intro")}</p>

          <h2 className="text-xl font-bold mt-8 mb-3">{t("pages.cancellation.s1T")}</h2>
          <p className="text-muted-foreground">{t("pages.cancellation.s1B")}</p>

          <h2 className="text-xl font-bold mt-8 mb-3">{t("pages.cancellation.s2T")}</h2>
          <p className="text-muted-foreground">{t("pages.cancellation.s2B")}</p>
          <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
            <li>{t("pages.cancellation.s2L1")}</li>
            <li>{t("pages.cancellation.s2L2")}</li>
            <li>{t("pages.cancellation.s2L3")}</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-3">{t("pages.cancellation.s3T")}</h2>
          <p className="text-muted-foreground">{t("pages.cancellation.s3B")}</p>

          <h2 className="text-xl font-bold mt-8 mb-3">{t("pages.cancellation.s4T")}</h2>
          <p className="text-muted-foreground">
            {t("pages.cancellation.s4B")}{" "}
            <a href="mailto:hello@orbitdine.com" className="text-primary hover:underline">hello@orbitdine.com</a>.
          </p>
        </article>
      </main>
      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default CancellationPolicyPage;
