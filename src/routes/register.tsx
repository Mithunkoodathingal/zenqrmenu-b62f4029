import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create your restaurant account — OrbitDine" },
      { name: "description", content: "Start using OrbitDine for your restaurant." },
      { property: "og:title", content: "Create your restaurant account — OrbitDine" },
      { property: "og:description", content: "Start using OrbitDine for your restaurant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="RegisterPage" />;
}
