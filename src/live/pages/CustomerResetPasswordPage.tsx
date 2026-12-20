import { useState } from "react";
import { Link, useSearchParams } from "@live/router-compat";
import { Loader2 } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Label } from "@live/components/ui/label";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import SEO from "@live/components/SEO";
import { PasswordInput } from "@live/pages/CustomerLoginPage";
import { plannedApi, isNotAvailable } from "@live/lib/api/planned";
import { normalizeError } from "@live/api/client";
import { passwordProblem } from "@live/lib/passwordRules";

/** Opened from the reset email: /account/reset-password?uid=…&token=… */
export default function CustomerResetPasswordPage() {
  const [sp] = useSearchParams();
  const uid = sp.get("uid") ?? "";
  const token = sp.get("token") ?? "";
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const problem = passwordProblem(pw);

  const save = async () => {
    setBusy(true); setError(null);
    try { await plannedApi.resetPassword(uid, token, pw); setDone(true); }
    catch (e) { setError(isNotAvailable(e) ? "Password reset isn't available on the server yet." : normalizeError(e).message); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="Set a new password | OrbitDine" description="Choose a new password for your diner account." noindex />
      <Navbar />
      <main className="flex-1 container max-w-md py-10 space-y-4">
        <h1 className="text-2xl font-bold">Set a new password</h1>
        <Card className="p-5 space-y-4">
          {!uid || !token ? (
            <p className="text-sm">This link is incomplete. <Link className="text-primary hover:underline" to="/account/login">Request a new one</Link>.</p>
          ) : done ? (
            <div className="space-y-3"><p className="text-sm">Your password is set. You can now sign in with it.</p>
              <Button asChild className="w-full"><Link to="/account/login">Sign in</Link></Button></div>
          ) : (
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!problem && pw === pw2 && !busy) save(); }}>
              <div><Label htmlFor="r-pw">New password</Label><PasswordInput id="r-pw" value={pw} onChange={setPw} autoComplete="new-password" />
                <p className={`text-xs mt-1 ${pw && problem ? "text-destructive" : "text-muted-foreground"}`}>{pw && problem ? problem : "At least 8 characters, with a letter and a number."}</p></div>
              <div><Label htmlFor="r-pw2">Confirm password</Label><PasswordInput id="r-pw2" value={pw2} onChange={setPw2} autoComplete="new-password" />
                {pw2 && pw2 !== pw && <p className="text-xs text-destructive mt-1">Passwords don't match.</p>}</div>
              {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
              <Button type="submit" className="w-full" disabled={busy || !!problem || pw !== pw2}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Save password</Button>
            </form>
          )}
        </Card>
      </main>
      <Footer />
    </div>
  );
}
