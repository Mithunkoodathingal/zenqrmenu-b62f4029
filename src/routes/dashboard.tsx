import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Restaurant dashboard — OrbitDine" },
      { name: "description", content: "Orders, menu, kitchen, delivery, inventory, staff and reports." },
      { property: "og:title", content: "Restaurant dashboard — OrbitDine" },
      { property: "og:description", content: "Orders, menu, kitchen, delivery, inventory, staff and reports." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="DashboardPage" />;
}
