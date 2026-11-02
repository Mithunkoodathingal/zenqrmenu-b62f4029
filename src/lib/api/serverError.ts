// Turns a Django / DRF error body into a readable message so screens show the
// server's actual reason instead of "Request failed with status code 400".
// Handles: {detail}, {error}, {message}, {non_field_errors:[...]},
// field errors {first_name:["This field is required."]}, plain lists and strings.
export function formatServerError(body: unknown, fallback = "Request failed"): string {
  if (body == null || body === "") return fallback;
  if (typeof body === "string") {
    // HTML error pages (Django debug / nginx) are not useful to show verbatim.
    return /^\s*</.test(body) ? fallback : body.slice(0, 300);
  }
  if (Array.isArray(body)) {
    const parts = body.map((b) => formatServerError(b, "")).filter(Boolean);
    return parts.length ? parts.join("; ") : fallback;
  }
  if (typeof body === "object") {
    const o = body as Record<string, unknown>;
    for (const k of ["detail", "error", "message"]) {
      const v = o[k];
      if (typeof v === "string" && v) return v;
    }
    const parts: string[] = [];
    for (const [key, val] of Object.entries(o)) {
      if (key === "success" || key === "status_code") continue;
      const msg = formatServerError(val, "");
      if (!msg) continue;
      parts.push(key === "non_field_errors" || key === "detail" ? msg : `${key}: ${msg}`);
    }
    return parts.length ? parts.join("; ") : fallback;
  }
  return String(body);
}
