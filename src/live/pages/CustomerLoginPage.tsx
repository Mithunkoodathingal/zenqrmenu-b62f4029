import { DEMO_DINER, DEMO_CUSTOMER_EMAIL, DEMO_PASSWORD } from "@live/lib/demo/demoData";
import { DEMO_FORCED } from "@live/lib/runtimeConfig";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "@live/router-compat";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Button } from "@live/components/ui/button";
import { Checkbox } from "@live/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@live/components/ui/tabs";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import SEO from "@live/components/SEO";
import { ServerPending } from "@live/components/common/ServerPending";
import { PhotoInput } from "@live/components/common/PhotoInput";
import { plannedApi, customerSession, isNotAvailable } from "@live/lib/api/planned";
import { normalizeError } from "@live/api/client";
import { notify } from "@live/lib/notify";
import { passwordProblem } from "@live/lib/passwordRules";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9 ]{10,15}$/;
const RESEND_SECONDS = 60;

export function PasswordInput({ id, value, onChange, autoComplete }: { id: string; value: string; onChange: (v: string) => void; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative mt-1">
      <Input id={id} type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} className="pr-10" />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 px-3 text-muted-foreground hover:text-foreground">
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

type Mode = "login" | "register" | "verify" | "forgot" | "forgot-sent";

/** Diner accounts: email + password sign-in; a 6-digit email code only activates a new account. */
export default function CustomerLoginPage() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const next = sp.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  const [mode, setMode] = useState<Mode>(sp.get("mode") === "register" ? "register" : "login");
  const [email, setEmail] = useState(DEMO_FORCED ? DEMO_CUSTOMER_EMAIL : "");
  const [password, setPassword] = useState(DEMO_FORCED ? DEMO_PASSWORD : "");
  const [confirm, setConfirm] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [terms, setTerms] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const emailOk = EMAIL_RE.test(email.trim());
  const pwProblem = passwordProblem(password);
  const regOk = emailOk && name.trim().length >= 2 && (!phone.trim() || PHONE_RE.test(phone.trim())) && terms && !pwProblem && password === confirm;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError(null); setNeedsPassword(false);
    try { await fn(); }
    catch (e) {
      if (isNotAvailable(e)) { setPending(e.endpoint); return; }
      if ((e as { response?: { data?: { code?: string } } })?.response?.data?.code === "password_not_set") setNeedsPassword(true);
      setError(normalizeError(e).message);
    } finally { setBusy(false); }
  };

  const signedIn = async (res: Awaited<ReturnType<typeof plannedApi.login>>, created: boolean) => {
    customerSession.set(res);
    if (created && photo) {
      try {
        const me = await plannedApi.uploadMyPhoto(photo);
        customerSession.set({ ...res, customer: { ...res.customer, ...me } });
      } catch { notify.error("Account created, but the photo didn't upload. Add it from My account."); }
    }
    notify.success(created ? "Email verified — welcome!" : "Signed in");
    nav(safeNext, { replace: true });
  };

  const login = () => run(async () => signedIn(await plannedApi.login(email.trim(), password), false));
  const register = () => run(async () => {
    await plannedApi.register({ name: name.trim(), email: email.trim(), password, phone: phone.trim() || undefined, marketing_opt_in: consent });
    setMode("verify"); setCode(""); setCooldown(RESEND_SECONDS);
    notify.success(`Code sent to ${email.trim()}`);
  });
  const verify = () => run(async () => signedIn(await plannedApi.verifyEmail(email.trim(), code.trim()), true));
  const resend = () => run(async () => {
    await plannedApi.resendCode(email.trim());
    setCooldown(RESEND_SECONDS);
    notify.success("A new code is on its way");
  });
  const forgot = () => run(async () => { await plannedApi.forgotPassword(email.trim()); setMode("forgot-sent"); });

  const go = (m: Mode) => { setMode(m); setError(null); setNeedsPassword(false); setCode(""); };
  const tab = mode === "register" ? "register" : "login";
  const title = { login: "Sign in to order", register: "Create your diner account", verify: "Verify your email", forgot: "Reset your password", "forgot-sent": "Check your email" }[mode];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="Diner Sign In | OrbitDine" description="Sign in or create a diner account to order pick-up and delivery, use offers and write reviews." noindex />
      <Navbar />
      <main className="flex-1 container max-w-md py-10 space-y-4">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-muted-foreground">Needed for pick-up, delivery, offers and reviews. Dine-in works without an account. Restaurant owner? <Link to="/login" className="text-primary hover:underline">Restaurant login</Link></p>
        {DEMO_DINER && (mode === "login" || mode === "register") && (
          <div className="rounded-lg border border-dashed border-primary/50 bg-primary/5 p-3 text-xs">
            <strong>Demo:</strong> sign in as {DEMO_CUSTOMER_EMAIL} with password <strong>{DEMO_PASSWORD}</strong>.{DEMO_FORCED ? " The details are filled in for you." : " Any other email is a real account and gets a real email."}
          </div>
        )}
        {pending ? <ServerPending feature="Diner accounts" endpoint={pending} /> : (
          <Card className="p-5 space-y-4">
            {(mode === "login" || mode === "register") && (
              <Tabs value={tab} onValueChange={(v) => go(v as Mode)}>
                <TabsList className="grid grid-cols-2 w-full">
                  <TabsTrigger value="login">Sign in</TabsTrigger>
                  <TabsTrigger value="register">Create account</TabsTrigger>
                </TabsList>
              </Tabs>
            )}

            {mode === "login" && (
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (emailOk && password && !busy) login(); }}>
                <div><Label htmlFor="c-email">Email</Label><Input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" placeholder="you@example.com" autoComplete="email" /></div>
                <div>
                  <div className="flex items-center justify-between"><Label htmlFor="c-pw">Password</Label>
                    <button type="button" className="text-xs text-primary hover:underline" onClick={() => go("forgot")}>Forgot password?</button></div>
                  <PasswordInput id="c-pw" value={password} onChange={setPassword} autoComplete="current-password" />
                </div>
                {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
                {needsPassword && (
                  <Button type="button" variant="outline" className="w-full" onClick={forgot} disabled={busy}>Email me a link to set a password</Button>
                )}
                <Button type="submit" className="w-full" disabled={busy || !emailOk || !password}>
                  {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Sign in
                </Button>
                <p className="text-sm text-center text-muted-foreground">New here? <button type="button" className="text-primary hover:underline" onClick={() => go("register")}>Create account</button></p>
              </form>
            )}

            {mode === "register" && (
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (regOk && !busy) register(); }}>
                <PhotoInput name={name} onChange={setPhoto} label="Photo (optional)" />
                <div><Label htmlFor="c-name">Full name</Label><Input id="c-name" value={name} maxLength={150} onChange={(e) => setName(e.target.value)} className="mt-1" autoComplete="name" /></div>
                <div><Label htmlFor="c-email">Email</Label><Input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" placeholder="you@example.com" autoComplete="email" /></div>
                <div><Label htmlFor="c-phone">Mobile number (optional)</Label><Input id="c-phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" placeholder="+91 98765 43210" autoComplete="tel" />
                  {phone.trim() && !PHONE_RE.test(phone.trim()) && <p className="text-xs text-destructive mt-1">Enter 10–15 digits.</p>}</div>
                <div><Label htmlFor="c-pw">Password</Label><PasswordInput id="c-pw" value={password} onChange={setPassword} autoComplete="new-password" />
                  <p className={`text-xs mt-1 ${password && pwProblem ? "text-destructive" : "text-muted-foreground"}`}>{password && pwProblem ? pwProblem : "At least 8 characters, with a letter and a number."}</p></div>
                <div><Label htmlFor="c-pw2">Confirm password</Label><PasswordInput id="c-pw2" value={confirm} onChange={setConfirm} autoComplete="new-password" />
                  {confirm && confirm !== password && <p className="text-xs text-destructive mt-1">Passwords don't match.</p>}</div>
                <label className="flex items-start gap-2 text-sm">
                  <Checkbox checked={consent} onCheckedChange={(v) => setConsent(v === true)} className="mt-0.5" aria-label="Marketing emails" />
                  <span>Email me offers and news from restaurants I order from. <span className="text-muted-foreground">Unsubscribe any time.</span></span>
                </label>
                <label className="flex items-start gap-2 text-sm">
                  <Checkbox checked={terms} onCheckedChange={(v) => setTerms(v === true)} className="mt-0.5" aria-label="Accept terms" />
                  <span>I agree to the <Link to="/terms" className="text-primary hover:underline">terms</Link> and <Link to="/privacy" className="text-primary hover:underline">privacy policy</Link>.</span>
                </label>
                {error && <p className="text-sm text-destructive" role="alert">{error}{/Sign in instead/.test(error) && <> <button type="button" className="underline" onClick={() => go("login")}>Sign in</button></>}</p>}
                <Button type="submit" className="w-full" disabled={busy || !regOk}>
                  {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Create account
                </Button>
              </form>
            )}

            {mode === "verify" && (
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (code.length === 6 && !busy) verify(); }}>
                <p className="text-sm">Enter the 6-digit code we emailed to <b>{email}</b>. It expires in 10 minutes. Check your spam folder if it doesn't arrive.</p>
                <Input aria-label="6-digit code" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="••••••" autoFocus />
                {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
                <Button type="submit" className="w-full" disabled={busy || code.length !== 6}>
                  {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Verify email
                </Button>
                <div className="flex justify-between">
                  <Button type="button" variant="ghost" size="sm" onClick={() => go("register")}>Change details</Button>
                  <Button type="button" variant="ghost" size="sm" disabled={busy || cooldown > 0} onClick={resend}>{cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}</Button>
                </div>
              </form>
            )}

            {mode === "forgot" && (
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (emailOk && !busy) forgot(); }}>
                <p className="text-sm text-muted-foreground">Enter your account email and we'll send a link to set a new password.</p>
                <div><Label htmlFor="c-email">Email</Label><Input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" autoComplete="email" /></div>
                {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
                <Button type="submit" className="w-full" disabled={busy || !emailOk}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Send reset link</Button>
                <Button type="button" variant="ghost" className="w-full" onClick={() => go("login")}>Back to sign in</Button>
              </form>
            )}

            {mode === "forgot-sent" && (
              <div className="space-y-4">
                <p className="text-sm">If an account exists for <b>{email}</b>, we've sent a link to set a new password. It expires in 1 hour.</p>
                <Button variant="outline" className="w-full" onClick={() => go("login")}>Back to sign in</Button>
              </div>
            )}
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
}
