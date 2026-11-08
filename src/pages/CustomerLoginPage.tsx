import { DEMO_ENABLED, DEMO_CUSTOMER_EMAIL, DEMO_OTP } from "@/lib/demo/demoData";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Loader2, Mail } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { ServerPending } from "@/components/common/ServerPending";
import { PhotoInput } from "@/components/common/PhotoInput";
import { plannedApi, customerSession, isNotAvailable, type OtpIntent } from "@/lib/api/planned";
import { normalizeError } from "@/api/client";
import { notify } from "@/lib/notify";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9 ]{10,15}$/;

/** Diner sign-in and registration, both confirmed with a 6-digit email code. */
export default function CustomerLoginPage() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const next = sp.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  const [intent, setIntent] = useState<OtpIntent>(sp.get("mode") === "register" ? "register" : "login");
  const [step, setStep] = useState<"details" | "code">("details");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [terms, setTerms] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const reg = intent === "register";
  const detailsOk = EMAIL_RE.test(email.trim()) && (!reg || (name.trim().length >= 2 && (!phone.trim() || PHONE_RE.test(phone.trim())) && terms));

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError(null);
    try { await fn(); }
    catch (e) {
      if (isNotAvailable(e)) setPending(e.endpoint);
      else setError(normalizeError(e).message);
    } finally { setBusy(false); }
  };

  const send = () => run(async () => {
    await plannedApi.requestEmailOtp(email.trim(), intent);
    setStep("code");
    notify.success("We sent a 6-digit code to your email");
  });
  const verify = () => run(async () => {
    const res = await plannedApi.verifyEmailOtp(email.trim(), code.trim(), reg ? name.trim() : undefined, reg ? { phone: phone.trim() || undefined, marketing_opt_in: consent } : undefined);
    customerSession.set(res);
    if (reg && photo) {
      try {
        const me = await plannedApi.uploadMyPhoto(photo);
        customerSession.set({ ...res, customer: { ...res.customer, ...me } });
      } catch { notify.error("Account created, but the photo didn't upload. Add it from My account."); }
    }
    notify.success(reg ? "Account created — welcome!" : "Signed in");
    nav(safeNext, { replace: true });
  });

  const switchTo = (v: OtpIntent) => { setIntent(v); setStep("details"); setError(null); setCode(""); };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="Diner Sign In | ZenQRMenu" description="Sign in or create a diner account to order pick-up and delivery, use offers and write reviews." noindex />
      <Navbar />
      <main className="flex-1 container max-w-md py-10 space-y-4">
        <h1 className="text-2xl font-bold">{reg ? "Create your diner account" : "Sign in to order"}</h1>
        <p className="text-sm text-muted-foreground">Needed for pick-up, delivery, offers and reviews. Dine-in works without an account. Restaurant owner? <Link to="/login" className="text-primary hover:underline">Restaurant login</Link></p>
        {DEMO_ENABLED && (
          <div className="rounded-lg border border-dashed border-primary/50 bg-primary/5 p-3 text-xs">
            <strong>Demo:</strong> sign in as {DEMO_CUSTOMER_EMAIL}, or create an account with any email. The code is always <strong>{DEMO_OTP}</strong>.
          </div>
        )}
        {pending ? <ServerPending feature="Customer sign-in" endpoint={pending} /> : (
          <Card className="p-5 space-y-4">
            <Tabs value={intent} onValueChange={(v) => switchTo(v as OtpIntent)}>
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="login">Sign in</TabsTrigger>
                <TabsTrigger value="register">Create account</TabsTrigger>
              </TabsList>
            </Tabs>
            {step === "details" ? (
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (detailsOk && !busy) send(); }}>
                {reg && <PhotoInput name={name} onChange={setPhoto} label="Photo (optional)" />}
                {reg && <div><Label htmlFor="c-name">Full name</Label><Input id="c-name" value={name} maxLength={150} onChange={(e) => setName(e.target.value)} className="mt-1" autoComplete="name" /></div>}
                <div><Label htmlFor="c-email">Email</Label><Input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" placeholder="you@example.com" autoComplete="email" /></div>
                {reg && (
                  <>
                    <div><Label htmlFor="c-phone">Mobile number (optional)</Label><Input id="c-phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" placeholder="+91 98765 43210" autoComplete="tel" />
                      {phone.trim() && !PHONE_RE.test(phone.trim()) && <p className="text-xs text-destructive mt-1">Enter 10–15 digits.</p>}</div>
                    <label className="flex items-start gap-2 text-sm">
                      <Checkbox checked={consent} onCheckedChange={(v) => setConsent(v === true)} className="mt-0.5" aria-label="Marketing emails" />
                      <span>Email me offers and news from restaurants I order from. <span className="text-muted-foreground">Unsubscribe any time.</span></span>
                    </label>
                    <label className="flex items-start gap-2 text-sm">
                      <Checkbox checked={terms} onCheckedChange={(v) => setTerms(v === true)} className="mt-0.5" aria-label="Accept terms" />
                      <span>I agree to the <Link to="/terms" className="text-primary hover:underline">terms</Link> and <Link to="/privacy" className="text-primary hover:underline">privacy policy</Link>.</span>
                    </label>
                  </>
                )}
                {error && <p className="text-sm text-destructive" role="alert">{error}{/Create one/.test(error) && <> <button type="button" className="underline" onClick={() => switchTo("register")}>Create account</button></>}{/Sign in instead/.test(error) && <> <button type="button" className="underline" onClick={() => switchTo("login")}>Sign in</button></>}</p>}
                <Button type="submit" className="w-full" disabled={busy || !detailsOk}>
                  {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Mail className="h-4 w-4 mr-2" />}Send code
                </Button>
              </form>
            ) : (
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (code.length === 6 && !busy) verify(); }}>
                <p className="text-sm">Enter the code sent to <b>{email}</b></p>
                <Input aria-label="6-digit code" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="123456" autoFocus />
                {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
                <Button type="submit" className="w-full" disabled={busy || code.length !== 6}>
                  {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}{reg ? "Verify & create account" : "Verify & sign in"}
                </Button>
                <div className="flex justify-between">
                  <Button type="button" variant="ghost" size="sm" onClick={() => { setStep("details"); setError(null); }}>Change details</Button>
                  <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={send}>Resend code</Button>
                </div>
              </form>
            )}
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
}
