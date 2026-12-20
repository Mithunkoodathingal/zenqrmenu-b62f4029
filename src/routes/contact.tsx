import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact OrbitDine" },
      { name: "description", content: "Talk to the OrbitDine team about menus, ordering and restaurant operations." },
      { property: "og:title", content: "Contact OrbitDine" },
      { property: "og:description", content: "Talk to the OrbitDine team about menus, ordering and restaurant operations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="ContactPage" />;
}
