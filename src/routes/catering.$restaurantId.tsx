import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/catering/$restaurantId")({
  head: () => ({
    meta: [
      { title: "Catering — OrbitDine" },
      { name: "description", content: "Catering packages for your event." },
      { property: "og:title", content: "Catering — OrbitDine" },
      { property: "og:description", content: "Catering packages for your event." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="CateringPage" />;
}
