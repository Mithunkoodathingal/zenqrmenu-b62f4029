import { Link, useParams } from "@live/router-compat";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import SEO from "@live/components/SEO";
import { Card } from "@live/components/ui/card";
import { Badge } from "@live/components/ui/badge";
import { ServerPending } from "@live/components/common/ServerPending";
import { cateringApi, type CateringStatus } from "@live/lib/api/catering";
import { isNotAvailable } from "@live/lib/api/planned";

const STEPS: { key: CateringStatus; label: string }[] = [
  { key: "requested", label: "Enquiry sent" }, { key: "quoted", label: "Quote received" },
  { key: "confirmed", label: "Confirmed" }, { key: "preparing", label: "Preparing" }, { key: "completed", label: "Event served" },
];

export default function CateringEnquiryPage() {
  const id = Number(useParams().enquiryId);
  const q = useQuery({ queryKey: ["catering-enquiry", id], queryFn: () => cateringApi.get(id), retry: false, refetchInterval: 10_000 });
  const e = q.data;
  const idx = e ? STEPS.findIndex((s) => s.key === e.status) : -1;
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="Catering enquiry | OrbitDine" description="Status of your catering enquiry." noindex />
      <Navbar />
      <main className="flex-1 container max-w-2xl py-6 space-y-4">
        <Link to="/account" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />My account</Link>
        {q.isLoading && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
        {q.error && (isNotAvailable(q.error) ? <ServerPending feature="Catering enquiry status" endpoint="GET /menu/api/catering/enquiries/{id}/" /> : <Card className="p-4 text-sm">We couldn't find this enquiry.</Card>)}
        {e && (
          <Card className="p-5 space-y-4">
            <div>
              <p className="text-xs text-muted-foreground">Catering enquiry {e.is_test_order && <Badge variant="secondary" className="ml-1">Test order</Badge>}</p>
              <h1 className="text-xl font-bold">#{e.reference}</h1>
              <p className="text-sm text-muted-foreground">{e.restaurant_name} · {e.event_date} at {e.event_time} · {e.guest_count} guests</p>
            </div>
            {e.status === "cancelled" ? <p className="text-sm font-semibold text-destructive">This enquiry was cancelled.</p> : (
              <ol className="space-y-2">{STEPS.map((s, i) => (
                <li key={s.key} className="flex items-center gap-3 text-sm">
                  <span className={`h-3 w-3 rounded-full ${i <= idx ? "bg-primary" : "bg-muted"}`} />
                  <span className={i <= idx ? "font-medium" : "text-muted-foreground"}>{s.label}</span>
                </li>))}
              </ol>
            )}
            <div className="border-t pt-3 text-sm space-y-1">
              <p>Estimated total: <b>₹{Number(e.estimated_total).toLocaleString("en-IN")}</b></p>
              {e.quoted_total != null && <p>Restaurant quote: <b className="text-primary">₹{Number(e.quoted_total).toLocaleString("en-IN")}</b></p>}
              <p className="text-muted-foreground">Venue: {e.venue_address}</p>
            </div>
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
}
