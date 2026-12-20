import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/payment-failure")({
  head: () => ({
    meta: [
      { title: "Payment failed — OrbitDine" },
      { name: "description", content: "Your payment did not go through." },
      { property: "og:title", content: "Payment failed — OrbitDine" },
      { property: "og:description", content: "Your payment did not go through." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="PaymentFailurePage" />;
}
