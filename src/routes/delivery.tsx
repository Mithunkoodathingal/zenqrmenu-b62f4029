import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/delivery")({
  head: () => ({
    meta: [
      { title: "Delivery order — OrbitDine" },
      { name: "description", content: "Get your food delivered." },
      { property: "og:title", content: "Delivery order — OrbitDine" },
      { property: "og:description", content: "Get your food delivered." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="DeliveryPage" />;
}
