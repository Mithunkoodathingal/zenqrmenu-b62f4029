import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy policy — OrbitDine" },
      { name: "description", content: "How OrbitDine handles your information." },
      { property: "og:title", content: "Privacy policy — OrbitDine" },
      { property: "og:description", content: "How OrbitDine handles your information." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="PrivacyPage" />;
}
