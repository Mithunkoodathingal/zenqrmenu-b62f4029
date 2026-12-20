import { Link } from "@live/router-compat";
import { useTranslation } from "react-i18next";
import BrandMark from "@live/components/BrandMark";
import { BRAND } from "@live/lib/brand";
import LanguageSwitcher from "@live/components/LanguageSwitcher";

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="border-t bg-card">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <BrandMark />
            </Link>
            <p className="text-muted-foreground text-sm max-w-sm">
              Restaurants, ordering and operations — connected.
            </p>
            <div className="mt-4">
              <LanguageSwitcher variant="compact" />
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">{t("footer.product")}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/features" className="hover:text-primary transition-colors">{t("nav.features")}</Link></li>
              <li><Link to="/pricing" className="hover:text-primary transition-colors">{t("nav.pricing")}</Link></li>
              <li><Link to="/#how-it-works" className="hover:text-primary transition-colors">{t("footer.howItWorks")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">{t("footer.company")}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-primary transition-colors">{t("nav.about")}</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition-colors">{t("nav.contact")}</Link></li>
              <li><a href="https://wa.me/918921367476" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">{t("footer.whatsapp")}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">{t("footer.legal")}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/privacy" className="hover:text-primary transition-colors">{t("footer.privacy")}</Link></li>
              <li><Link to="/terms" className="hover:text-primary transition-colors">{t("footer.terms")}</Link></li>
              <li><Link to="/refund-policy" className="hover:text-primary transition-colors">{t("footer.refund")}</Link></li>
              <li><Link to="/cancellation-policy" className="hover:text-primary transition-colors">{t("footer.cancellation")}</Link></li>
              <li><Link to="/login" className="hover:text-primary transition-colors">{t("nav.login")}</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} {BRAND.name}. {t("footer.rights")}</p>
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:text-primary transition-colors">{t("footer.privacy")}</Link>
            <Link to="/terms" className="hover:text-primary transition-colors">{t("footer.terms")}</Link>
            <Link to="/contact" className="hover:text-primary transition-colors">{t("footer.help")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
