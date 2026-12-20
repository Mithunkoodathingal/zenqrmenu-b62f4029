import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/account/login")({
  head: () => ({
    meta: [
      { title: "Sign in — OrbitDine" },
      { name: "description", content: "Sign in to order and track." },
      { property: "og:title", content: "Sign in — OrbitDine" },
      { property: "og:description", content: "Sign in to order and track." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="CustomerLoginPage" />;
}
