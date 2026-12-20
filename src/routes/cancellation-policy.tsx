import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/cancellation-policy")({
  head: () => ({
    meta: [
      { title: "Cancellation policy — OrbitDine" },
      { name: "description", content: "How to cancel an OrbitDine subscription." },
      { property: "og:title", content: "Cancellation policy — OrbitDine" },
      { property: "og:description", content: "How to cancel an OrbitDine subscription." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="CancellationPolicyPage" />;
}
