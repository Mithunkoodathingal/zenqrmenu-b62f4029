import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "OrbitDine features" },
      { name: "description", content: "QR menus, ordering, kitchen display, delivery, inventory, staff and analytics in one place." },
      { property: "og:title", content: "OrbitDine features" },
      { property: "og:description", content: "QR menus, ordering, kitchen display, delivery, inventory, staff and analytics in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="FeaturesPage" />;
}
