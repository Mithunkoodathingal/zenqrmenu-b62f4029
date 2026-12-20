import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Forgot password — OrbitDine" },
      { name: "description", content: "Reset your restaurant account password." },
      { property: "og:title", content: "Forgot password — OrbitDine" },
      { property: "og:description", content: "Reset your restaurant account password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="ForgotPasswordPage" />;
}
