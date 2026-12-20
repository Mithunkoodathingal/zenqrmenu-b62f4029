import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Super Admin · Logistics — OrbitDine" },
      { name: "description", content: "OrbitDine logistics, delivery wallets and settlements." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Super Admin · Logistics — OrbitDine" },
      { property: "og:description", content: "OrbitDine logistics, delivery wallets and settlements." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="AdminLogisticsPage" />;
}
