import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/staff/")({
  head: () => ({
    meta: [
      { title: "Staff workspace — OrbitDine" },
      { name: "description", content: "Your shifts and tasks." },
      { property: "og:title", content: "Staff workspace — OrbitDine" },
      { property: "og:description", content: "Your shifts and tasks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="StaffHomePage" />;
}
