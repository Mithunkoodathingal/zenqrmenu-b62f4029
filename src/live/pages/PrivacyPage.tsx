import { useTranslation } from "react-i18next";
import SEO from "@live/components/SEO";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";

const PrivacyPage = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="Privacy Policy — OrbitDine"
        description="Read the OrbitDine privacy policy: what data we collect, how we use it, and your rights."
        canonical="/privacy"
      />
      <Navbar />
      <main className="flex-1 py-16">
        <article className="container max-w-3xl prose prose-slate dark:prose-invert">
          <h1 className="text-4xl font-extrabold font-heading mb-2">{t("pages.privacy.title")}</h1>
          <p className="text-sm text-muted-foreground mb-8">{t("pages.privacy.updated")}</p>

          {(["s1", "s2", "s3", "s4", "s5"] as const).map((k) => (
            <div key={k}>
              <h2 className="text-xl font-bold mt-8 mb-3">{t(`pages.privacy.${k}T`)}</h2>
              <p className="text-muted-foreground">{t(`pages.privacy.${k}B`)}</p>
            </div>
          ))}
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPage;
