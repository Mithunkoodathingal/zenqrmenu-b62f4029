import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Menu, X, UserRound, Store, MapPin } from "lucide-react";
import zenLogo from "@/assets/zen-logo.png";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getToken, clearToken, clearStoredUser } from "@/lib/auth";
import { apiLogout } from "@/lib/api";
import { clearStoredSubscriptionStatus } from "@/hooks/useSubscription";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isLoggedIn = !!getToken();
  const hasCustomer = typeof window !== "undefined" && !!localStorage.getItem("zen_customer_session");

  const navItems = [
    { label: t("nav.home"), path: "/" },
    { label: t("nav.features"), path: "/features" },
    { label: t("nav.pricing"), path: "/pricing" },
    { label: t("nav.about"), path: "/about" },
    { label: t("nav.contact"), path: "/contact" },
  ];

  const scrollToSection = (hash: string) => {
    setMobileOpen(false);
    if (location.pathname !== "/") return;
    const el = document.querySelector(hash);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    try { await apiLogout(); } catch { /* ignore */ }
    clearStoredSubscriptionStatus();
    clearToken();
    clearStoredUser();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary p-1.5">
            <img src={zenLogo} alt="Zen Menu" className="h-full w-full object-contain" />
          </div>
          <span className="text-xl font-bold font-heading text-gradient">zen menu</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "text-sm font-medium text-muted-foreground hover:text-primary transition-colors",
                location.pathname === item.path && "text-primary"
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitcher />
          {isLoggedIn ? (
            <>
              <Link to="/dashboard">
                <Button variant="ghost" size="sm">{t("nav.dashboard")}</Button>
              </Link>
              <Button variant="hero" size="sm" onClick={handleLogout}>{t("nav.logout")}</Button>
            </>
          ) : (
            <>
              <Link to="/nearby">
                <Button variant="ghost" size="sm"><MapPin className="h-4 w-4 mr-1" />Find restaurants</Button>
              </Link>
              <Link to={hasCustomer ? "/account" : "/account/login"}>
                <Button variant="ghost" size="sm"><UserRound className="h-4 w-4 mr-1" />{hasCustomer ? "My account" : "Diner sign in"}</Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="sm"><Store className="h-4 w-4 mr-1" />Restaurant login</Button>
              </Link>
              <Link to="/register">
                <Button variant="hero" size="sm">{t("nav.getStarted")}</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <div className="md:hidden flex items-center gap-1">
          <ThemeToggle size="icon" />
          <LanguageSwitcher variant="icon" />
          <button
            className="p-2 text-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-background animate-fade-in">
          <div className="container py-4 flex flex-col gap-3">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-muted-foreground hover:text-primary py-2"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex flex-wrap gap-3 pt-2">
              {isLoggedIn ? (
                <>
                  <Link to="/dashboard" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">{t("nav.dashboard")}</Button>
                  </Link>
                  <Button variant="hero" className="flex-1" onClick={handleLogout}>{t("nav.logout")}</Button>
                </>
              ) : (
                <>
                  <Link to="/nearby" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full"><MapPin className="h-4 w-4 mr-1" />Find restaurants</Button>
                  </Link>
                  <Link to={hasCustomer ? "/account" : "/account/login"} className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">{hasCustomer ? "My account" : "Diner sign in"}</Button>
                  </Link>
                  <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">Restaurant login</Button>
                  </Link>
                  <Link to="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="hero" className="w-full">{t("nav.getStarted")}</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
