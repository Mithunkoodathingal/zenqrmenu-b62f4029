import { useParams, Link } from "@live/router-compat";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Loader2, MailX, CheckCircle2 } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { Card } from "@live/components/ui/card";
import SEO from "@live/components/SEO";
import { ServerPending } from "@live/components/common/ServerPending";
import { isNotAvailable, plannedApi } from "@live/lib/api/planned";
import { normalizeError } from "@live/api/client";

/** One-click unsubscribe target for marketing emails. No sign-in needed. */
export default function UnsubscribePage() {
  const { token = "" } = useParams();
  const info = useQuery({ queryKey: ["unsub", token], queryFn: () => plannedApi.unsubscribeInfo(token), retry: false });
  const go = useMutation({ mutationFn: () => plannedApi.unsubscribe(token) });
  const done = go.isSuccess || info.data?.unsubscribed;
  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <SEO title="Unsubscribe — OrbitDine" description="Stop marketing emails from a restaurant." canonical="/unsubscribe" noindex />
      <Card className="max-w-md w-full p-6 text-center space-y-4">
        {info.isLoading ? <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
          : isNotAvailable(info.error) ? <ServerPending feature="Unsubscribe" endpoint={info.error.endpoint} />
          : info.error ? <p className="text-destructive">{normalizeError(info.error).message}</p>
          : done ? (
            <>
              <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
              <h1 className="text-xl font-bold font-heading">You're unsubscribed</h1>
              <p className="text-sm text-muted-foreground">{info.data?.email} won't get marketing emails from {info.data?.restaurant ?? "this restaurant"} any more. Order updates still arrive.</p>
            </>
          ) : (
            <>
              <MailX className="h-10 w-10 text-primary mx-auto" />
              <h1 className="text-xl font-bold font-heading">Stop marketing emails?</h1>
              <p className="text-sm text-muted-foreground">{info.data?.email} will stop getting offers and news from {info.data?.restaurant ?? "this restaurant"}.</p>
              <Button variant="hero" className="w-full" disabled={go.isPending} onClick={() => go.mutate()}>{go.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Unsubscribe</Button>
              {go.error && <p className="text-sm text-destructive">{normalizeError(go.error).message}</p>}
            </>
          )}
        <Link to="/" className="text-sm text-primary hover:underline">Back to OrbitDine</Link>
      </Card>
    </div>
  );
}
