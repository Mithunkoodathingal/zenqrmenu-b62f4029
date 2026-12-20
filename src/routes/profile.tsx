import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — OrbitDine" },
      { name: "description", content: "Your diner profile." },
      { property: "og:title", content: "Your profile — OrbitDine" },
      { property: "og:description", content: "Your diner profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="CustomerProfilePage" />;
}
