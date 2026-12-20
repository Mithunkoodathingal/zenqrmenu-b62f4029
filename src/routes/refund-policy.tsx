import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { title: "Refund policy — OrbitDine" },
      { name: "description", content: "How refunds work on OrbitDine." },
      { property: "og:title", content: "Refund policy — OrbitDine" },
      { property: "og:description", content: "How refunds work on OrbitDine." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="RefundPolicyPage" />;
}
