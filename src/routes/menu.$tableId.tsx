import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/menu/$tableId")({
  head: () => ({
    meta: [
      { title: "Table menu — OrbitDine" },
      { name: "description", content: "Order from your table." },
      { property: "og:title", content: "Table menu — OrbitDine" },
      { property: "og:description", content: "Order from your table." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="MenuViewPage" />;
}
