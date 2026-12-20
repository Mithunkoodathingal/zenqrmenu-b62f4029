import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/kitchen")({
  head: () => ({
    meta: [
      { title: "Kitchen display — OrbitDine" },
      { name: "description", content: "Live kitchen order board." },
      { property: "og:title", content: "Kitchen display — OrbitDine" },
      { property: "og:description", content: "Live kitchen order board." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="KitchenPage" />;
}
