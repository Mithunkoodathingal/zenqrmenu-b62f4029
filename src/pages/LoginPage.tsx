import { useState } from "react";
import SEO from "@/components/SEO";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import zenLogo from "@/assets/zen-logo.png";
import { useToast } from "@/hooks/use-toast";
import { apiLogin, apiGetUser } from "@/lib/api";
import { setToken, setRefreshToken, setStoredUser } from "@/lib/auth";
import { clearStoredSubscriptionStatus } from "@/hooks/useSubscription";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { queryClient } from "@/App";
import { DEMO_ENABLED } from "@/lib/demo/demoData";
import { DEMO_OWNER_PASSWORD, DEMO_OWNER_USERNAME } from "@/lib/demo/owner/db";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiLogin({ username, password });

      // Handle email not verified (403)
      if (res.error === "Email not verified") {
        navigate("/verify-email", { state: { email: res.email || "" } });
        return;
      }

      if (res.error) {
        toast({ title: t("auth.loginFailed"), description: res.error, variant: "destructive" });
        return;
      }

      // Store tokens
      const accessToken = res.access ?? res.token ?? res.access_token ?? res.jwt;
      if (accessToken) setToken(accessToken);
      if (res.refresh) setRefreshToken(res.refresh);

      const user =
        res.user ??
        (await apiGetUser()
          .then((session) => session.user)
          .catch(() => undefined)) ??
        { username, email: "" };

      clearStoredSubscriptionStatus();
      setStoredUser(user);
      // Clear cached data from any previous session so the new user's
      // restaurant/subscription/menu data is fetched fresh.
      queryClient.clear();
      toast({ title: t("auth.welcomeBack"), description: `${user.email || user.username}` });
      navigate("/dashboard");
    } catch {
      toast({ title: t("common.error"), description: t("common.serverError"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <SEO title="Log In — ZenQR Menu" description="Log in to your ZenQR Menu dashboard to manage your digital menus and QR codes." canonical="/login" noindex />
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-primary p-1.5">
              <img src={zenLogo} alt="Zen Menu" className="h-full w-full object-contain" />
            </div>
            <span className="text-2xl font-bold font-heading text-gradient">zen menu</span>
          </Link>
        </div>

        <div className="bg-card rounded-xl shadow-elevated p-8 border">
          <h1 className="text-2xl font-bold font-heading text-center text-primary mb-6">{t("auth.login")}</h1>

          <GoogleSignInButton />

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">{t("auth.or")}</span></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="username">{t("auth.usernameOrEmail")}</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="johndoe or you@email.com"
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="password">{t("auth.password")}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1"
                required
              />
            </div>
            <Button variant="hero" className="w-full" type="submit" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> {t("auth.loggingIn")}</> : t("auth.login")}
            </Button>
          </form>

          {DEMO_ENABLED && (
            <div className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
              <p className="font-semibold text-foreground">Try the demo restaurant</p>
              <p className="text-muted-foreground mt-0.5">
                Username <span className="font-mono text-foreground">{DEMO_OWNER_USERNAME}</span> · password{" "}
                <span className="font-mono text-foreground">{DEMO_OWNER_PASSWORD}</span>. Demo data stays in this browser only.
              </p>
              <Button type="button" variant="outline" size="sm" className="mt-2"
                onClick={() => { setUsername(DEMO_OWNER_USERNAME); setPassword(DEMO_OWNER_PASSWORD); }}>
                Fill demo details
              </Button>
            </div>
          )}

          <div className="mt-4 text-center">
            <Link to="/forgot-password" className="text-sm text-primary hover:underline">{t("auth.forgot")}</Link>
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t("auth.noAccount")}{" "}
            <Link to="/register" className="text-primary font-semibold hover:underline">{t("auth.signupLink")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
