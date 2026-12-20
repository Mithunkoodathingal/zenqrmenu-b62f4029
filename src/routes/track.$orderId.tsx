import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/track/$orderId")({
  head: () => ({
    meta: [
      { title: "Track your order — OrbitDine" },
      { name: "description", content: "Follow your order from kitchen to you." },
      { property: "og:title", content: "Track your order — OrbitDine" },
      { property: "og:description", content: "Follow your order from kitchen to you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="CustomerTrackingPage" />;
}
