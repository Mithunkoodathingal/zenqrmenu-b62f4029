import { Link, useLocation, useNavigate } from "@live/router-compat";
import { useState } from "react";
import { Menu, X, UserRound, Store, MapPin, Home, ClipboardList, ShoppingBag } from "lucide-react";
import BrandMark from "@live/components/BrandMark";
import { Button } from "@live/components/ui/button";
import { cn } from "@live/lib/utils";
import { getToken, clearToken, clearStoredUser } from "@live/lib/auth";
import { apiLogout } from "@live/lib/api";
import { clearStoredSubscriptionStatus } from "@live/hooks/useSubscription";
import { useCart } from "@live/context/CartContext";
import LanguageSwitcher from "@live/components/LanguageSwitcher";
import ThemeToggle from "@live/components/ThemeToggle";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isLoggedIn = !!getToken();
  const hasCustomer = !!localStorage.getItem("zen_customer_session");
  const { totals } = useCart();
  const accountPath = hasCustomer ? "/account" : "/account/login";
  const navItems = [
    { label: "Discover", path: "/", icon: Home },
    { label: "Nearby", path: "/nearby", icon: MapPin },
    { label: "Orders", path: hasCustomer ? "/account?tab=orders" : "/account/login?next=%2Faccount", icon: ClipboardList },
  ];
  const mobileItems = [...navItems, { label: "Account", path: accountPath, icon: UserRound }];
  const dinerRoute = location.pathname === "/" || location.pathname === "/nearby" || location.pathname === "/profile" || location.pathname === "/account" || location.pathname.startsWith("/track/");
  const active = (path: string) => location.pathname + location.search === path || (path === "/account" && location.pathname === "/account" && !location.search);
  const handleLogout = async () => {
    setMobileOpen(false);
    try { await apiLogout(); } catch { /* local session still clears */ }
    clearStoredSubscriptionStatus(); clearToken(); clearStoredUser(); navigate("/login", { replace: true });
  };

  return <>
    <nav aria-label="Main navigation" className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-lg">
      <div className="container flex h-20 items-center justify-between gap-3">
        <Link to="/" aria-label="OrbitDine home"><BrandMark /></Link>
        <div className="hidden lg:flex items-center gap-1">
          {navItems.map(item => <Button asChild variant="ghost" key={item.label} className={cn("text-muted-foreground", active(item.path) && "text-primary bg-accent")}><Link to={item.path} aria-current={active(item.path) ? "page" : undefined}>{item.label}</Link></Button>)}
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          {totals.itemCount > 0 && <Button asChild variant="ghost" size="sm"><Link to="/checkout" aria-label={`Cart, ${totals.itemCount} items`}><ShoppingBag /><span>{totals.itemCount}</span></Link></Button>}
          <span className="hidden sm:inline-flex"><ThemeToggle size="icon" /></span>
          <span className="hidden xl:inline-flex"><LanguageSwitcher /></span>
          <Button asChild variant="ghost" size="sm" className="hidden lg:inline-flex"><Link to={accountPath}><UserRound />{hasCustomer ? "My account" : "Diner sign in"}</Link></Button>
          <Button asChild variant="outline" size="sm" className="hidden md:inline-flex"><Link to={isLoggedIn ? "/dashboard" : "/login"}><Store />{isLoggedIn ? "Restaurant portal" : "For restaurants"}</Link></Button>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X /> : <Menu />}</Button>
        </div>
      </div>
      {mobileOpen && <div className="lg:hidden border-t bg-card container py-4 flex flex-col gap-2">
        {[...mobileItems, { label: "For restaurants", path: isLoggedIn ? "/dashboard" : "/login", icon: Store }, { label: "Features", path: "/features", icon: Store }, { label: "Plans", path: "/pricing", icon: Store }, { label: "About", path: "/about", icon: Store }, { label: "Contact", path: "/contact", icon: Store }].map(item =>
          <Button key={item.label} asChild variant="ghost" className="justify-start"><Link to={item.path} onClick={() => setMobileOpen(false)}>{item.label}</Link></Button>)}
        <div className="flex items-center justify-between border-t pt-3"><ThemeToggle size="icon" /><LanguageSwitcher variant="compact" />{isLoggedIn && <Button variant="ghost" onClick={handleLogout}>Restaurant logout</Button>}</div>
      </div>}
    </nav>
    {dinerRoute && <>
      <nav aria-label="Diner navigation" className="fixed bottom-0 inset-x-0 z-40 border-t bg-card md:hidden pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-4 h-16">{mobileItems.map(item => <Button asChild variant="ghost" key={item.label} className={cn("h-full rounded-none flex-col gap-1 px-1 text-[11px] text-muted-foreground", active(item.path) && "text-primary bg-accent")}><Link to={item.path} aria-current={active(item.path) ? "page" : undefined}><item.icon className="h-5 w-5" />{item.label}</Link></Button>)}</div>
      </nav>
    </>}
  </>;
};
export default Navbar;
