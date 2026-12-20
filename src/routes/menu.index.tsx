import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/menu/")({
  head: () => ({
    meta: [
      { title: "Menu — OrbitDine" },
      { name: "description", content: "Browse the menu and order." },
      { property: "og:title", content: "Menu — OrbitDine" },
      { property: "og:description", content: "Browse the menu and order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="MenuViewPage" />;
}
