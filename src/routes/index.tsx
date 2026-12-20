import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OrbitDine — Restaurants, ordering & operations" },
      { name: "description", content: "Discover restaurants and order for pickup, delivery or catering, and run your restaurant with OrbitDine." },
      { property: "og:title", content: "OrbitDine — Restaurants, ordering & operations" },
      { property: "og:description", content: "Discover restaurants and order for pickup, delivery or catering, and run your restaurant with OrbitDine." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="LandingPage" />;
}
