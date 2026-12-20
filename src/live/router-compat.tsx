/**
 * Small adapter that gives the ported pages the router hooks they were written with,
 * backed by the app's TanStack Router. Keeps page code unchanged.
 */
import { forwardRef, useEffect, useMemo, useCallback, type AnchorHTMLAttributes, type ReactNode, type MouseEvent } from "react";
import { useRouter, useRouterState, useParams as useTsParams } from "@tanstack/react-router";

export type To = string | { pathname?: string; search?: string; hash?: string };
export interface NavigateOptions { replace?: boolean; state?: unknown }

const toHref = (to: To): string => {
  if (typeof to === "string") return to;
  return `${to.pathname ?? ""}${to.search ? (to.search.startsWith("?") ? to.search : `?${to.search}`) : ""}${to.hash ?? ""}`;
};

function resolve(href: string, current: string): string {
  if (/^https?:|^mailto:|^tel:/.test(href)) return href;
  if (href.startsWith("/") || href.startsWith("?") || href.startsWith("#")) {
    return href.startsWith("/") ? href : `${current}${href}`;
  }
  try { return new URL(href, `http://x${current.endsWith("/") ? current : `${current}/`}`).pathname; } catch { return href; }
}

export function useNavigate() {
  const router = useRouter();
  return useCallback((to: To | number, opts?: NavigateOptions) => {
    if (typeof to === "number") { router.history.go(to); return; }
    const href = resolve(toHref(to), router.state.location.pathname);
    if (/^https?:/.test(href)) { window.location.assign(href); return; }
    void router.navigate({ href, replace: !!opts?.replace, ...(opts?.state !== undefined ? { state: opts.state as never } : {}) });
  }, [router]);
}

export function useLocation() {
  const loc = useRouterState({ select: (s) => s.location });
  return useMemo(() => ({
    pathname: loc.pathname,
    search: loc.searchStr ? (loc.searchStr.startsWith("?") ? loc.searchStr : `?${loc.searchStr}`) : "",
    hash: loc.hash ? `#${loc.hash}` : "",
    state: (loc.state as unknown as Record<string, unknown>) ?? null,
    key: loc.state?.__TSR_key ?? "default",
  }), [loc]);
}

export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): T {
  return useTsParams({ strict: false }) as unknown as T;
}

type SetParams = URLSearchParams | Record<string, string> | string | ((prev: URLSearchParams) => URLSearchParams | Record<string, string>);
export function useSearchParams(): [URLSearchParams, (next: SetParams, opts?: NavigateOptions) => void] {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const set = useCallback((next: SetParams, opts?: NavigateOptions) => {
    const v = typeof next === "function" ? next(new URLSearchParams(search)) : next;
    const sp = v instanceof URLSearchParams ? v : new URLSearchParams(v as Record<string, string>);
    const qs = sp.toString();
    navigate(`${pathname}${qs ? `?${qs}` : ""}${hash}`, opts);
  }, [pathname, search, hash, navigate]);
  return [params, set];
}

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: To; replace?: boolean; state?: unknown; children?: ReactNode;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(({ to, replace, state, onClick, target, ...rest }, ref) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const href = resolve(toHref(to), pathname);
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || target === "_blank" || /^https?:|^mailto:|^tel:/.test(href)) return;
    e.preventDefault();
    navigate(href, { ...(replace ? { replace } : {}), ...(state !== undefined ? { state } : {}) });
  };
  return <a ref={ref} href={href} target={target} onClick={handle} {...rest} />;
});
Link.displayName = "Link";

export interface NavLinkProps extends Omit<LinkProps, "className" | "children"> {
  className?: string | ((s: { isActive: boolean; isPending: boolean }) => string | undefined);
  children?: ReactNode | ((s: { isActive: boolean; isPending: boolean }) => ReactNode);
  end?: boolean;
}
export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(({ className, children, end, to, ...rest }, ref) => {
  const { pathname } = useLocation();
  const target = toHref(to).split("?")[0] ?? "";
  const isActive = end || target === "/" ? pathname === target : pathname === target || pathname.startsWith(`${target}/`);
  const s = { isActive, isPending: false };
  return <Link ref={ref} to={to} className={typeof className === "function" ? className(s) : className} {...rest}>{typeof children === "function" ? children(s) : children}</Link>;
});
NavLink.displayName = "NavLink";

export function Navigate({ to, replace, state }: { to: To; replace?: boolean; state?: unknown }) {
  const navigate = useNavigate();
  const href = toHref(to);
  useEffect(() => { navigate(href, { ...(replace ? { replace } : {}), ...(state !== undefined ? { state } : {}) }); }, [href]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
