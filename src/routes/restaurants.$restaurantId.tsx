import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/restaurants/$restaurantId")({
  head: () => ({
    meta: [
      { title: "Restaurant — OrbitDine" },
      { name: "description", content: "Menu, hours, reviews and ordering." },
      { property: "og:title", content: "Restaurant — OrbitDine" },
      { property: "og:description", content: "Menu, hours, reviews and ordering." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="RestaurantProfilePage" />;
}
