import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/dev/flow-tester")({
  head: () => ({
    meta: [
      { title: "Flow tester — OrbitDine" },
      { name: "description", content: "Try every OrbitDine flow." },
      { property: "og:title", content: "Flow tester — OrbitDine" },
      { property: "og:description", content: "Try every OrbitDine flow." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="DevFlowTesterPage" />;
}
