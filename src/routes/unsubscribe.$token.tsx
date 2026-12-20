import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/unsubscribe/$token")({
  head: () => ({
    meta: [
      { title: "Unsubscribe — OrbitDine" },
      { name: "description", content: "Manage email preferences." },
      { property: "og:title", content: "Unsubscribe — OrbitDine" },
      { property: "og:description", content: "Manage email preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="UnsubscribePage" />;
}
