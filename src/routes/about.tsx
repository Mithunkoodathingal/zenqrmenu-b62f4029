import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About OrbitDine" },
      { name: "description", content: "Why OrbitDine exists and how it helps restaurants and diners." },
      { property: "og:title", content: "About OrbitDine" },
      { property: "og:description", content: "Why OrbitDine exists and how it helps restaurants and diners." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="AboutPage" />;
}
