import { lazy, Suspense, type ComponentType, type LazyExoticComponent, type ReactNode } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { RoutePending } from "@/components/route-pending";

// Ported OrbitDine pages load in the browser only (they use maps, storage and the in-browser demo server).
const pageModules = import.meta.glob("../live/pages/*.tsx");
const rootModules = import.meta.glob("../live/LiveRoot.tsx");

type Mod = { default: ComponentType<{ children?: ReactNode }> };
const cache = new Map<string, LazyExoticComponent<ComponentType<{ children?: ReactNode }>>>();

function lazyFrom(loaders: Record<string, () => Promise<unknown>>, key: string) {
  const hit = cache.get(key);
  if (hit) return hit;
  const load = loaders[key];
  if (!load) throw new Error(`Missing page module ${key}`);
  const c = lazy(() => load() as Promise<Mod>);
  cache.set(key, c);
  return c;
}

export function LiveShell({ children }: { children: ReactNode }) {
  const Root = lazyFrom(rootModules, "../live/LiveRoot.tsx");
  return (
    <ClientOnly fallback={<RoutePending />}>
      <Suspense fallback={<RoutePending />}>
        <Root>{children}</Root>
      </Suspense>
    </ClientOnly>
  );
}

export function LivePage({ name }: { name: string }) {
  const Page = lazyFrom(pageModules, `../live/pages/${name}.tsx`);
  return (
    <ClientOnly fallback={<RoutePending />}>
      <Suspense fallback={<RoutePending />}>
        <Page />
      </Suspense>
    </ClientOnly>
  );
}
