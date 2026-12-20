import { Link } from "@live/router-compat";
import { useQuery } from "@tanstack/react-query";
import { Loader2, ChefHat, ClipboardList, Bike, LayoutDashboard, Users } from "lucide-react";
import { Card } from "@live/components/ui/card";
import SEO from "@live/components/SEO";
import { ServerPending } from "@live/components/common/ServerPending";
import { plannedApi, isNotAvailable } from "@live/lib/api/planned";
import { normalizeError } from "@live/api/client";
import { STAFF_DESTINATIONS } from "@live/lib/portalNavigation";

type Tile = { to: string; label: string; icon: typeof ChefHat; desc: string };
const TILES: Record<string, Tile[]> = {
  owner: [{ to: "/dashboard", label: "Owner dashboard", icon: LayoutDashboard, desc: "Everything for your restaurant" }],
  manager: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, desc: "Orders, menu, staff" },
    { to: "/kitchen", label: "Kitchen", icon: ChefHat, desc: "Live kitchen board" },
  ],
  chef: [{ to: "/kitchen", label: "Kitchen", icon: ChefHat, desc: "Cook and move orders" }],
  kitchen: [{ to: "/kitchen", label: "Kitchen", icon: ChefHat, desc: "Cook and move orders" }],
  waiter: [{ to: "/dashboard", label: "Orders", icon: ClipboardList, desc: "Take and serve table orders" }],
  cashier: [{ to: "/dashboard", label: "Orders & payments", icon: ClipboardList, desc: "Bills and receipts" }],
  delivery: [{ to: "/staff/deliveries", label: "My deliveries", icon: Bike, desc: "Trips and live location" }],
};

/** Role-based landing for staff — the role comes from the server, never chosen here. */
export default function StaffHomePage() {
  const q = useQuery({ queryKey: ["staff-me"], retry: false, queryFn: plannedApi.staffMe });
  const tiles = (STAFF_DESTINATIONS[q.data?.role?.toLowerCase() ?? ""] ?? []).map(d => ({ ...d, icon: d.to.includes("kitchen") ? ChefHat : d.to.includes("deliver") || d.to.includes("dispatch") ? Bike : LayoutDashboard, desc: "" }));
  return (
    <div className="min-h-screen bg-background">
      <SEO title="Staff | OrbitDine" description="Your staff workspace." noindex />
      <main className="container max-w-2xl py-8 space-y-4">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Users className="h-6 w-6 text-primary" />Staff workspace</h1>
        {q.isLoading && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
        {isNotAvailable(q.error) && <ServerPending feature="Staff role dashboards" endpoint={q.error.endpoint} />}
        {q.error && !isNotAvailable(q.error) && <Card className="p-4 text-sm text-destructive">{normalizeError(q.error).message}</Card>}
        {q.data && (
          <>
            <p className="text-muted-foreground">Signed in as <b>{q.data.name}</b> · <span className="capitalize">{q.data.role}</span></p>
            {tiles.length === 0 && <Card className="p-4 text-sm">No tools are set up for this role yet.</Card>}
            <div className="grid sm:grid-cols-2 gap-3">
              {tiles.map((t) => (
                <Link key={t.label} to={t.to}>
                  <Card className="p-5 hover:border-primary transition-colors">
                    <t.icon className="h-6 w-6 text-primary mb-2" />
                    <p className="font-semibold">{t.label}</p>
                    <p className="text-sm text-muted-foreground">{t.desc}</p>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
