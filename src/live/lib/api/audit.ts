// Audit log — wired to the Django backend `/audit/logs/`.
// NOTE: the backend applies an extra permission check, so an authenticated user
// can still receive 403. Callers must not show audit data on 403.
import { auditApiRaw } from "@live/api/payments";
import { paymentsApiRaw } from "@live/api/payments";

export interface AuditEvent {
  id: string | number;
  timestamp: string;
  action: string;
  description?: string;
  user?: string | null;
  metadata?: Record<string, unknown>;
}

function unwrap(res: unknown): any[] {
  if (Array.isArray(res)) return res;
  const r = res as { logs?: any[]; results?: any[] };
  return r?.logs ?? r?.results ?? [];
}

function map(row: any): AuditEvent {
  return {
    id: row.id,
    timestamp: row.created_at ?? row.timestamp ?? "",
    action: row.action ?? row.event ?? "",
    description: row.description ?? row.message,
    user: row.user ?? null,
    metadata: row.metadata,
  };
}

export const auditApi = {
  /** Payment audit trail comes back with the payment detail response. */
  paymentTimeline: async (paymentId: string | number): Promise<AuditEvent[]> => {
    const detail = await paymentsApiRaw.paymentDetail(paymentId);
    return (detail?.audit_logs ?? []).map(map);
  },
  logs: async (params?: Record<string, unknown>): Promise<AuditEvent[]> =>
    unwrap(await auditApiRaw.logs(params)).map(map),
};
