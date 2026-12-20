/**
 * The branch the restaurant portal is currently looking at. While the dashboard is open, every
 * portal GET carries `?branch=<id>` so lists (orders, tables, reviews, staff, receipts…) show that
 * branch only; no value means "all branches". The server must ignore it for staff and use their
 * assigned branch instead.
 */
let scope: string | null = null;
export const setBranchScope = (id: string | number | null) => { scope = id === null ? null : String(id); };
export const getBranchScope = () => scope;

/** Adds the branch to a GET url unless the caller already chose one. */
export function withBranchScope(url: string, method = "GET"): string {
  if (!scope || method.toUpperCase() !== "GET" || /[?&]branch=/.test(url)) return url;
  if (/\/api\/(customers|public|restaurants|branches)\//.test(url) || /\/public\/?(\?|$)/.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}branch=${encodeURIComponent(scope)}`;
}
