import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/nearby")({
  head: () => ({
    meta: [
      { title: "Restaurants near you — OrbitDine" },
      { name: "description", content: "Find restaurants for pickup, delivery or catering near you." },
      { property: "og:title", content: "Restaurants near you — OrbitDine" },
      { property: "og:description", content: "Find restaurants for pickup, delivery or catering near you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="NearbyRestaurantsPage" />;
}
