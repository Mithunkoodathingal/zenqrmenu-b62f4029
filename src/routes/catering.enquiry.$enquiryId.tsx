import { createFileRoute } from "@tanstack/react-router";
import { LivePage } from "@/lib/live-pages";

export const Route = createFileRoute("/catering/enquiry/$enquiryId")({
  head: () => ({
    meta: [
      { title: "Catering enquiry — OrbitDine" },
      { name: "description", content: "Status of your catering enquiry." },
      { property: "og:title", content: "Catering enquiry — OrbitDine" },
      { property: "og:description", content: "Status of your catering enquiry." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  return <LivePage name="CateringEnquiryPage" />;
}
