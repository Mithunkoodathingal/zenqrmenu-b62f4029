import { useEffect, useCallback, useState } from "react";
import { useNavigate } from "@live/router-compat";
import { useToast } from "@live/hooks/use-toast";
import { setToken, setRefreshToken, setStoredUser } from "@live/lib/auth";
import { apiGetUser } from "@live/lib/api";
import { clearStoredSubscriptionStatus } from "@live/hooks/useSubscription";
import { Loader2 } from "lucide-react";
import { DEMO_FORCED } from "@live/lib/runtimeConfig";
import { apiLogin } from "@live/lib/api";
import { DEMO_OWNER_PASSWORD, DEMO_OWNER_USERNAME } from "@live/lib/demo/owner/db";

const GOOGLE_CLIENT_ID = "886773285585-fg35vj7ot1884qvkp64q9l7n8gst3tfn.apps.googleusercontent.com";
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.orbitdine.com";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (element: HTMLElement, config: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export default function GoogleSignInButton() {
  return DEMO_FORCED ? <DemoGoogleButton /> : <RealGoogleSignInButton />;
}

/** Demo mode: looks like Google sign-in and signs in the demo restaurant without contacting Google. */
function DemoGoogleButton() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const go = async () => {
    setLoading(true);
    try {
      const res = await apiLogin({ username: DEMO_OWNER_USERNAME, password: DEMO_OWNER_PASSWORD });
      const access = res.access ?? res.token ?? res.access_token ?? res.jwt;
      if (access) setToken(access);
      if (res.refresh) setRefreshToken(res.refresh);
      const user = res.user ?? (await apiGetUser().then((s) => s.user).catch(() => undefined)) ?? { username: DEMO_OWNER_USERNAME, email: "" };
      clearStoredSubscriptionStatus();
      setStoredUser(user);
      toast({ title: "Welcome!", description: "Signed in to the demo restaurant" });
      navigate("/dashboard");
    } finally { setLoading(false); }
  };
  return (
    <div className="w-full flex justify-center px-2">
      <button type="button" onClick={go} disabled={loading} className="flex h-10 w-full max-w-[400px] items-center justify-center gap-3 rounded-md border border-input bg-card text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
          <svg viewBox="0 0 48 48" className="h-[18px] w-[18px]" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
        )}
        Continue with Google
      </button>
    </div>
  );
}

function RealGoogleSignInButton() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleCredentialResponse = useCallback(
    async (response: { credential: string }) => {
      setLoading(true);
      try {
        const res = await fetch(`${BASE_URL}/api/auth/google/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id_token: response.credential }),
        });

        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error("Invalid response from server");
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || data.detail || "Google login failed");
        }

        const accessToken = data.access ?? data.access_token ?? data.token ?? data.key;
        if (accessToken) setToken(accessToken);
        if (data.refresh) setRefreshToken(data.refresh);

        const user =
          data.user ??
          (await apiGetUser()
            .then((session) => session.user)
            .catch(() => undefined)) ??
          { username: data.email || "User", email: data.email || "" };

        clearStoredSubscriptionStatus();
        setStoredUser(user);

        toast({ title: "Welcome!", description: `Signed in as ${user.email || user.username}` });
        navigate("/dashboard");
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Google sign-in failed";
        toast({ title: "Error", description: message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    },
    [navigate, toast]
  );

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      window.google?.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
      });

      const btnEl = document.getElementById("google-signin-btn");
      if (btnEl) {
        const btnWidth = Math.min(btnEl.offsetWidth || 320, 400);
        window.google?.accounts.id.renderButton(btnEl, {
          theme: "outline",
          size: "large",
          width: String(btnWidth),
          text: "continue_with",
          shape: "rectangular",
          logo_alignment: "center",
        });
      }
    };
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [handleCredentialResponse]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-3">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">Signing in with Google...</span>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center px-2">
      <div id="google-signin-btn" className="w-full max-w-[400px]" />
    </div>
  );
}
