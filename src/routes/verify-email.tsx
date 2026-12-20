import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/verify-email")({
  head: () => ({
    meta: [
      { title: "Verify your email — OrbitDine" },
      { name: "description", content: "Confirm your email address." },
      { property: "og:title", content: "Verify your email — OrbitDine" },
      { property: "og:description", content: "Confirm your email address." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="VerifyEmailPage" />;
}
