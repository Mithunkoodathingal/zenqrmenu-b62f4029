import { useTranslation } from "react-i18next";
import SEO from "@live/components/SEO";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import { Link } from "@live/router-compat";
import { Button } from "@live/components/ui/button";

const AboutPage = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="About OrbitDine — Our Mission"
        description="OrbitDine helps restaurants go contactless with beautiful QR code menus. Learn about our mission, team, and what drives us."
        canonical="/about"
        keywords="about OrbitDine, digital menu company, QR menu team"
      />
      <Navbar />
      <main className="flex-1">
        <section className="gradient-hero py-20 lg:py-28">
          <div className="container max-w-3xl text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold font-heading">
              {t("pages.about.title1")} <span className="text-gradient">{t("pages.about.title2")}</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">{t("pages.about.hero")}</p>
          </div>
        </section>

        <section className="py-16">
          <div className="container max-w-3xl space-y-8">
            <div>
              <h2 className="text-2xl font-bold mb-3">{t("pages.about.storyTitle")}</h2>
              <p className="text-muted-foreground">{t("pages.about.storyBody")}</p>
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-3">{t("pages.about.believeTitle")}</h2>
              <p className="text-muted-foreground">{t("pages.about.believeBody")}</p>
            </div>
            <div className="text-center pt-4">
              <Link to="/register">
                <Button variant="hero" size="lg">{t("pages.about.cta")}</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default AboutPage;
