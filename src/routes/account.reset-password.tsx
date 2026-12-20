import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/account/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — OrbitDine" },
      { name: "description", content: "Choose a new password." },
      { property: "og:title", content: "Reset password — OrbitDine" },
      { property: "og:description", content: "Choose a new password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="CustomerResetPasswordPage" />;
}
