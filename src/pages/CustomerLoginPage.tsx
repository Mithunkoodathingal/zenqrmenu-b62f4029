import { DEMO_ENABLED, DEMO_CUSTOMER_EMAIL, DEMO_OTP } from "@/lib/demo/demoData";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2, Mail } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { ServerPending } from "@/components/common/ServerPending";
import { plannedApi, customerSession, isNotAvailable } from "@/lib/api/planned";
import { normalizeError } from "@/api/client";
import { notify } from "@/lib/notify";

export default function CustomerLoginPage() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const next = sp.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); }
    catch (e) {
      if (isNotAvailable(e)) setPending(e.endpoint);
      else notify.error(normalizeError(e).message);
    } finally { setBusy(false); }
  };

  const send = () => run(async () => {
    await plannedApi.requestEmailOtp(email.trim());
    setStep("code");
    notify.success("We sent a 6-digit code to your email");
  });
  const verify = () => run(async () => {
    const res = await plannedApi.verifyEmailOtp(email.trim(), code.trim(), name.trim() || undefined);
    customerSession.set(res);
    nav(safeNext, { replace: true });
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="Customer Sign In | ZenQRMenu" description="Sign in with your email to see your orders and write reviews." noindex />
      <Navbar />
      <main className="flex-1 container max-w-md py-10 space-y-4">
        <h1 className="text-2xl font-bold">Sign in to order</h1>
        <p className="text-sm text-muted-foreground">Needed for pick-up, delivery, coupons and reviews. Dine-in works without signing in.</p>
        {DEMO_ENABLED && (
          <div className="mb-3 rounded-lg border border-dashed border-primary/50 bg-primary/5 p-3 text-xs">
            <strong>Demo account:</strong> {DEMO_CUSTOMER_EMAIL} · code <strong>{DEMO_OTP}</strong>
          </div>
        )}
        {pending ? <ServerPending feature="Customer sign-in" endpoint={pending} /> : (
          <Card className="p-5 space-y-4">
            {step === "email" ? (
              <>
                <div><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" placeholder="you@example.com" /></div>
                <div><Label>Name (optional)</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" /></div>
                <Button className="w-full" disabled={busy || !/^\S+@\S+\.\S+$/.test(email)} onClick={send}>
                  {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Mail className="h-4 w-4 mr-2" />}Send code
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm">Enter the code sent to <b>{email}</b></p>
                <Input inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="123456" />
                <Button className="w-full" disabled={busy || code.length !== 6} onClick={verify}>
                  {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Verify & sign in
                </Button>
                <Button variant="ghost" className="w-full" onClick={() => setStep("email")}>Use a different email</Button>
              </>
            )}
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
}
