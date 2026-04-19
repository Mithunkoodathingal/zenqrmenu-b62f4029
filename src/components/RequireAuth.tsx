import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import {
  getToken,
  getRefreshToken,
  refreshAccessToken,
  clearToken,
  clearStoredUser,
} from "@/lib/auth";
import { apiGetUser } from "@/lib/api";

type AuthStatus = "checking" | "ok" | "denied";

/**
 * Route guard:
 *  - No access token AND no refresh token → redirect to /login
 *  - Access token present → verify with /api/user/ (authFetch auto-refreshes on 401)
 *  - On verification failure → clear tokens and redirect to /login
 */
const RequireAuth = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const [status, setStatus] = useState<AuthStatus>("checking");

  useEffect(() => {
    let cancelled = false;

    const verify = async () => {
      const hasAccess = !!getToken();
      const hasRefresh = !!getRefreshToken();

      if (!hasAccess && !hasRefresh) {
        if (!cancelled) setStatus("denied");
        return;
      }

      // If only refresh exists, try to mint a new access token first.
      if (!hasAccess && hasRefresh) {
        const refreshed = await refreshAccessToken();
        if (!refreshed) {
          clearToken();
          clearStoredUser();
          if (!cancelled) setStatus("denied");
          return;
        }
      }

      // Validate token with the backend (authFetch handles 401 → refresh + retry)
      try {
        const session = await apiGetUser();
        if (cancelled) return;
        if (session.authenticated) {
          setStatus("ok");
        } else {
          clearToken();
          clearStoredUser();
          setStatus("denied");
        }
      } catch {
        if (cancelled) return;
        clearToken();
        clearStoredUser();
        setStatus("denied");
      }
    };

    verify();
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  if (status === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (status === "denied") {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <>{children}</>;
};

export default RequireAuth;
