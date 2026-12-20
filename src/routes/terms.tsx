import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of service — OrbitDine" },
      { name: "description", content: "The terms for using OrbitDine." },
      { property: "og:title", content: "Terms of service — OrbitDine" },
      { property: "og:description", content: "The terms for using OrbitDine." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="TermsPage" />;
}
