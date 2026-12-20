import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/staff/deliveries")({
  head: () => ({
    meta: [
      { title: "Deliveries — OrbitDine" },
      { name: "description", content: "Your delivery runs." },
      { property: "og:title", content: "Deliveries — OrbitDine" },
      { property: "og:description", content: "Your delivery runs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="DeliveryStaffPage" />;
}
