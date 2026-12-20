import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Label } from "@live/components/ui/label";
import { PasswordInput } from "@live/pages/CustomerLoginPage";
import { plannedApi, isNotAvailable } from "@live/lib/api/planned";
import { normalizeError } from "@live/api/client";
import { notify } from "@live/lib/notify";
import { passwordProblem } from "@live/lib/passwordRules";

export function ChangePasswordCard() {
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const problem = passwordProblem(pw);
  const ok = cur && !problem && pw === pw2;

  const save = async () => {
    setBusy(true); setError(null);
    try {
      await plannedApi.changePassword(cur, pw);
      notify.success("Password changed");
      setCur(""); setPw(""); setPw2("");
    } catch (e) {
      setError(isNotAvailable(e) ? "Changing passwords isn't available on the server yet." : normalizeError(e).message);
    } finally { setBusy(false); }
  };

  return (
    <Card className="p-5 space-y-3 mt-4">
      <h2 className="font-semibold">Change password</h2>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (ok && !busy) save(); }}>
        <div><Label htmlFor="cp-cur">Current password</Label><PasswordInput id="cp-cur" value={cur} onChange={setCur} autoComplete="current-password" /></div>
        <div><Label htmlFor="cp-new">New password</Label><PasswordInput id="cp-new" value={pw} onChange={setPw} autoComplete="new-password" />
          {pw && problem && <p className="text-xs text-destructive mt-1">{problem}</p>}</div>
        <div><Label htmlFor="cp-new2">Confirm new password</Label><PasswordInput id="cp-new2" value={pw2} onChange={setPw2} autoComplete="new-password" />
          {pw2 && pw2 !== pw && <p className="text-xs text-destructive mt-1">Passwords don't match.</p>}</div>
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        <Button type="submit" disabled={!ok || busy}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Update password</Button>
      </form>
    </Card>
  );
}
