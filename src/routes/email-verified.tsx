import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/email-verified")({
  head: () => ({
    meta: [
      { title: "Email verified — OrbitDine" },
      { name: "description", content: "Your email address is confirmed." },
      { property: "og:title", content: "Email verified — OrbitDine" },
      { property: "og:description", content: "Your email address is confirmed." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="EmailVerifiedPage" />;
}
