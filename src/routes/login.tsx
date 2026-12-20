import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Restaurant sign in — OrbitDine" },
      { name: "description", content: "Sign in to your OrbitDine restaurant dashboard." },
      { property: "og:title", content: "Restaurant sign in — OrbitDine" },
      { property: "og:description", content: "Sign in to your OrbitDine restaurant dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="LoginPage" />;
}
