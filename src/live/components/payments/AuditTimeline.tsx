import { usePaymentAudit } from "@live/hooks/usePayments";
import { Skeleton } from "@live/components/ui/skeleton";
import { EmptyState } from "@live/components/common/EmptyState";
import { Clock, User } from "lucide-react";
import type { AuditEvent } from "@live/lib/api/audit";

interface Props {
  paymentId: string | number;
}

export function AuditTimeline({ paymentId }: Props) {
  const { data, isLoading, error } = usePaymentAudit(paymentId);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}
      </div>
    );
  }
  if (error) {
    return <EmptyState title="Timeline unavailable" description="Audit log will appear here once available." />;
  }
  const events = (data as AuditEvent[] | undefined) ?? [];
  if (!events.length) {
    return <EmptyState title="No audit events yet" />;
  }

  return (
    <ol className="relative border-l ml-3 space-y-4">
      {events.map((e) => (
        <li key={e.id} className="ml-4">
          <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full bg-primary ring-4 ring-background" />
          <div className="text-sm font-medium capitalize">{e.action.replace(/_/g, " ")}</div>
          {e.description && <div className="text-sm text-muted-foreground">{e.description}</div>}
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(e.timestamp).toLocaleString()}</span>
            {e.user && <span className="inline-flex items-center gap-1"><User className="h-3 w-3" />{e.user}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}
