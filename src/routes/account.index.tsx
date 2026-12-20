import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/account/")({
  head: () => ({
    meta: [
      { title: "Your account — OrbitDine" },
      { name: "description", content: "Orders, addresses and profile." },
      { property: "og:title", content: "Your account — OrbitDine" },
      { property: "og:description", content: "Orders, addresses and profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="CustomerAccountPage" />;
}
