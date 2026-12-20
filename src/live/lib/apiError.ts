// ============================================================================
// API ERROR NORMALIZATION
// ----------------------------------------------------------------------------
// Every network call should go through `handleApiError(e)` (or the
// `withApiToast` wrapper) so users see a uniform, non-technical error message.
// ============================================================================
import { ApiError } from "./apiClient";
import { notify } from "./notify";
import type { ApiErrorShape } from "./contracts/apiContracts";

export interface NormalizedError extends ApiErrorShape {
  isNetwork: boolean;
  isAuth: boolean;
  isServer: boolean;
  isValidation: boolean;
  retryable: boolean;
}

export function normalizeApiError(e: unknown): NormalizedError {
  if (e instanceof ApiError) {
    const status = e.status;
    return {
      code: (e.data as any)?.code ?? `HTTP_${status}`,
      message: friendly(e.message, status),
      status,
      details: (e.data as any) ?? undefined,
      isNetwork: false,
      isAuth: status === 401 || status === 403,
      isServer: status >= 500,
      isValidation: status === 400 || status === 422,
      retryable: status >= 500 || status === 408 || status === 429,
    };
  }
  if (e instanceof TypeError && /fetch|network/i.test(e.message)) {
    return {
      code: "NETWORK",
      message: "You appear to be offline. Please check your connection.",
      status: 0,
      isNetwork: true,
      isAuth: false,
      isServer: false,
      isValidation: false,
      retryable: true,
    };
  }
  const msg = e instanceof Error ? e.message : String(e ?? "Unknown error");
  return {
    code: "UNKNOWN",
    message: msg || "Something went wrong.",
    status: 0,
    isNetwork: false,
    isAuth: false,
    isServer: false,
    isValidation: false,
    retryable: false,
  };
}

function friendly(msg: string, status: number): string {
  if (msg === "LOGIN_REQUIRED") return "Please sign in to continue.";
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return "We couldn't find what you were looking for.";
  if (status === 409) return "That action conflicts with the current state.";
  if (status === 429) return "Too many requests — please slow down.";
  if (status >= 500) return "Our server hiccupped. Please try again shortly.";
  return msg || "Something went wrong.";
}

export function handleApiError(e: unknown, title = "Something went wrong"): NormalizedError {
  const n = normalizeApiError(e);
  notify.error(title, n.message);
  return n;
}

/** Wrap any async call with standard toast + normalized error propagation. */
export async function withApiToast<T>(
  fn: () => Promise<T>,
  msgs: { loading?: string; success?: string; errorTitle?: string } = {}
): Promise<T> {
  try {
    const r = await fn();
    if (msgs.success) notify.success(msgs.success);
    return r;
  } catch (e) {
    handleApiError(e, msgs.errorTitle ?? "Request failed");
    throw normalizeApiError(e);
  }
}
