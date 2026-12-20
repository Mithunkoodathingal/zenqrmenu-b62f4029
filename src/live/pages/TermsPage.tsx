import { useTranslation } from "react-i18next";
import SEO from "@live/components/SEO";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";

const TermsPage = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="Terms of Service — OrbitDine"
        description="The terms governing your use of OrbitDine, including subscriptions, refunds, and acceptable use."
        canonical="/terms"
      />
      <Navbar />
      <main className="flex-1 py-16">
        <article className="container max-w-3xl">
          <h1 className="text-4xl font-extrabold font-heading mb-2">{t("pages.terms.title")}</h1>
          <p className="text-sm text-muted-foreground mb-8">{t("pages.terms.updated")}</p>

          {(["s1", "s2", "s3", "s4", "s5", "s6"] as const).map((k) => (
            <div key={k}>
              <h2 className="text-xl font-bold mt-8 mb-3">{t(`pages.terms.${k}T`)}</h2>
              <p className="text-muted-foreground">{t(`pages.terms.${k}B`)}</p>
            </div>
          ))}
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default TermsPage;
