import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — OrbitDine" },
      { name: "description", content: "Review and place your order." },
      { property: "og:title", content: "Checkout — OrbitDine" },
      { property: "og:description", content: "Review and place your order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="CheckoutPage" />;
}
