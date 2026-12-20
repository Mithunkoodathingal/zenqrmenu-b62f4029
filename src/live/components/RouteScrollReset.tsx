import { useEffect } from "react";
import { useLocation } from "@live/router-compat";
/** A new page starts at its heading; query-only filter changes keep the reader's position. */
export default function RouteScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); }, [pathname]);
  return null;
}