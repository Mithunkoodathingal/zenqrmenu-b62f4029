import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/pickup")({
  head: () => ({
    meta: [
      { title: "Pickup order — OrbitDine" },
      { name: "description", content: "Order ahead and pick up." },
      { property: "og:title", content: "Pickup order — OrbitDine" },
      { property: "og:description", content: "Order ahead and pick up." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="PickupPage" />;
}
