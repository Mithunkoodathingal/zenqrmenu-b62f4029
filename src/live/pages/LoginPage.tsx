import { useState } from "react";
import SEO from "@live/components/SEO";
import { Link, useNavigate } from "@live/router-compat";
import { useTranslation } from "react-i18next";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Loader2 } from "lucide-react";
import BrandMark from "@live/components/BrandMark";
import { useToast } from "@live/hooks/use-toast";
import { apiLogin, apiGetUser } from "@live/lib/api";
import { setToken, setRefreshToken, setStoredUser } from "@live/lib/auth";
import { clearStoredSubscriptionStatus } from "@live/hooks/useSubscription";
import GoogleSignInButton from "@live/components/GoogleSignInButton";
import { queryClient } from "@live/App";
import { DEMO_FORCED } from "@live/lib/runtimeConfig";
import { DEMO_RESTAURANT } from "@live/lib/demo/demoData";
import { DEMO_OWNER_PASSWORD, DEMO_OWNER_USERNAME } from "@live/lib/demo/owner/db";
import { staffApi } from "@live/lib/api/staff";
import { homeForRole } from "@live/lib/staffAccess";

/** Demo staff the visitor can sign in as; these match the demo restaurant's seeded team. */
const DEMO_STAFF = [
  { label: "Manager · Main branch", id: "EMP001", pin: "3001" },
  { label: "Chef · Main branch", id: "EMP002", pin: "3002" },
  { label: "Cashier · Beach Road", id: "EMP003", pin: "3003" },
  { label: "Rider · Main branch", id: "9000002001", pin: "2001" },
];

const LoginPage = () => {
  const [username, setUsername] = useState(DEMO_FORCED ? DEMO_OWNER_USERNAME : "");
  const [password, setPassword] = useState(DEMO_FORCED ? DEMO_OWNER_PASSWORD : "");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"owner" | "staff">("owner");
  const [staffId, setStaffId] = useState("");
  const [staffSecret, setStaffSecret] = useState("");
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

  const handleStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await staffApi.login(staffId, staffSecret);
      setToken(res.access);
      if (res.refresh) setRefreshToken(res.refresh);
      clearStoredSubscriptionStatus();
      setStoredUser(res.user ?? { username: res.staff.name, email: "" });
      queryClient.clear();
      toast({ title: t("auth.welcomeBack"), description: `${res.staff.name}${res.staff.branch_name ? ` · ${res.staff.branch_name}` : ""}` });
      navigate(homeForRole(res.staff.role));
    } catch (err) {
      toast({ title: t("auth.loginFailed"), description: err instanceof Error ? err.message : t("common.serverError"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <SEO title="Log In — OrbitDine" description="Log in to your OrbitDine dashboard to manage your digital menus and QR codes." canonical="/login" noindex />
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <BrandMark />
          </Link>
        </div>

        <div className="bg-card rounded-lg shadow-elevated p-8 border">
          <h1 className="text-2xl font-bold font-heading text-center text-primary mb-4">{t("auth.login")}</h1>

          <div className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1 mb-5" role="tablist" aria-label="Who is signing in">
            {(["owner", "staff"] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
                className={`rounded-md py-2 text-sm font-medium transition-colors ${mode === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
                {m === "owner" ? "Owner" : "Staff / Rider"}
              </button>
            ))}
          </div>

          {mode === "staff" ? (
            <>
              <form onSubmit={handleStaffSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="staff-identifier">Phone number or employee ID</Label>
                  <Input id="staff-identifier" value={staffId} onChange={(e) => setStaffId(e.target.value)} placeholder="9000003001 or EMP001" className="mt-1" autoComplete="username" required />
                </div>
                <div>
                  <Label htmlFor="staff-secret">PIN or password</Label>
                  <Input id="staff-secret" type="password" value={staffSecret} onChange={(e) => setStaffSecret(e.target.value)} placeholder="4-digit PIN" className="mt-1" autoComplete="current-password" required />
                </div>
                <Button variant="hero" className="w-full" type="submit" disabled={loading}>
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> {t("auth.loggingIn")}</> : "Sign in to my workspace"}
                </Button>
              </form>
              <p className="mt-3 text-xs text-muted-foreground">Your restaurant's owner sets these in Staff or Delivery Partners. You'll open straight into the screens for your role and branch.</p>
              {DEMO_RESTAURANT && (
                <div className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
                  <p className="font-semibold text-foreground">Try a demo team member</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {DEMO_STAFF.map((d) => (
                      <Button key={d.id} type="button" variant="outline" size="sm" className="h-auto whitespace-normal py-1.5 text-xs"
                        onClick={() => { setStaffId(d.id); setStaffSecret(d.pin); }}>{d.label}</Button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (<>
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

          {DEMO_RESTAURANT && (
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

          </>)}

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
