import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — OrbitDine" },
      {
        name: "description",
        content:
          "Starter, Growth and Pro restaurant plans from ₹999/month, with two months free on annual billing and a 14-day Pro trial.",
      },
      { property: "og:title", content: "Pricing — OrbitDine" },
      {
        property: "og:description",
        content:
          "Starter, Growth and Pro restaurant plans from ₹999/month, with two months free on annual billing and a 14-day Pro trial.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="PricingPage" />;
}
