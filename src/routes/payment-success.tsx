import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/payment-success")({
  head: () => ({
    meta: [
      { title: "Payment successful — OrbitDine" },
      { name: "description", content: "Your payment went through." },
      { property: "og:title", content: "Payment successful — OrbitDine" },
      { property: "og:description", content: "Your payment went through." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="PaymentSuccessPage" />;
}
