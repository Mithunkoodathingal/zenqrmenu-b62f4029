/**
 * Shown while a route's data is loading (router `defaultPendingComponent`).
 * Brand mark only: colors come from the theme tokens, never hardcoded utilities.
 */
export function RoutePending() {
  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4"
      role="status"
      aria-live="polite"
    >
      <span className="flex items-center gap-3">
        <svg viewBox="0 0 64 64" className="h-10 w-10" aria-hidden="true">
          <circle cx="32" cy="32" r="30" fill="var(--primary)" />
          <circle
            cx="32"
            cy="32"
            r="13"
            fill="none"
            stroke="var(--primary-foreground)"
            strokeWidth="5"
          />
          <g
            className="animate-orbit-spin"
            style={{ transformBox: "view-box", transformOrigin: "32px 32px" }}
          >
            <ellipse
              cx="32"
              cy="32"
              rx="26"
              ry="9"
              fill="none"
              stroke="var(--primary-foreground)"
              strokeOpacity="0.7"
              strokeWidth="3"
              transform="rotate(-25 32 32)"
            />
          </g>
        </svg>
        <span className="font-display text-2xl font-bold tracking-tight text-foreground">
          OrbitDine
        </span>
      </span>

      <span className="h-1 w-44 overflow-hidden rounded-full bg-muted">
        <span className="block h-full w-1/3 rounded-full bg-primary animate-orbit-sweep" />
      </span>

      <span className="sr-only">Loading</span>
    </div>
  );
}
