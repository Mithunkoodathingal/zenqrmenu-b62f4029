/** Applies page title and meta tags from the ported pages to the document head in the browser. */
import { Children, isValidElement, useEffect, type ReactNode, type ReactElement } from "react";

type El = ReactElement<Record<string, unknown>>;
export function Helmet({ children }: { children?: ReactNode }) {
  const items = Children.toArray(children).filter(isValidElement) as El[];
  const key = JSON.stringify(items.map((c) => [c.type, c.props]));
  useEffect(() => {
    for (const c of items) {
      const p = c.props;
      if (c.type === "title") document.title = String(Array.isArray(p["children"]) ? (p["children"] as unknown[]).join("") : p["children"] ?? "");
      else if (c.type === "meta") {
        const attr = p["property"] ? "property" : p["name"] ? "name" : null;
        if (!attr) continue;
        const sel = `meta[${attr}="${String(p[attr])}"]`;
        let m = document.head.querySelector<HTMLMetaElement>(sel);
        if (!m) { m = document.createElement("meta"); m.setAttribute(attr, String(p[attr])); document.head.appendChild(m); }
        m.setAttribute("content", String(p["content"] ?? ""));
      }
    }
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
export function HelmetProvider({ children }: { children?: ReactNode }) { return <>{children}</>; }
