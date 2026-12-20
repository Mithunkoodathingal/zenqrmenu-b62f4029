import { Activity, Bike, ChefHat, Clock, IndianRupee, ShoppingBag, Smile, Wallet } from "lucide-react";
import { StatCard } from "@live/components/common/StatCard";
import { useDashboardWidgets } from "@live/hooks/useDashboardWidgets";
import { useQuery } from "@tanstack/react-query";
import { fetchOrders } from "@live/lib/orderApi";
import { inventoryApi } from "@live/lib/api/inventory";
import { Button } from "@live/components/ui/button";
import { Badge } from "@live/components/ui/badge";
import { Link } from "@live/router-compat";

/** Enterprise dashboard overview widgets. Auto-refreshes. */
export default function DashboardWidgets() {
  const { data, error, refetch } = useDashboardWidgets();
  const orders = useQuery({ queryKey: ["overview-orders"], queryFn: () => fetchOrders(), retry: false, refetchInterval: 30000 });
  const stock = useQuery({ queryKey: ["overview-stock"], queryFn: () => inventoryApi.list(), retry: false, refetchInterval: 30000 });
  const live = (orders.data ?? []).filter(o => !["completed", "cancelled"].includes(o.status));
  const low = (stock.data ?? []).filter(i => i.status !== "in_stock");
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-heading">Overview</h1>
        <p className="text-sm text-muted-foreground">Restaurant-wide operations · today</p>
      </div>
      <div className="flex flex-wrap gap-2"><Button asChild><Link to="/dashboard?tab=orders">Accept orders</Link></Button><Button asChild variant="outline"><Link to="/dashboard?tab=kitchen">Kitchen board</Link></Button><Button asChild variant="outline"><Link to="/dashboard?tab=dispatch">Assign delivery</Link></Button><Button asChild variant="outline"><Link to="/dashboard?tab=menu">Manage menu</Link></Button></div>
      {error && <p className="text-sm text-destructive">Today’s summary could not load. <Button variant="ghost" size="sm" onClick={() => refetch()}>Retry</Button></p>}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <StatCard label="Today's Orders"        value={data?.todays_orders ?? "—"}   icon={ShoppingBag} />
        <StatCard label="Live Orders"           value={data?.live_orders ?? "—"}     icon={Activity} />
        <StatCard label="Kitchen Load"          value={data?.kitchen_load ?? "—"}    icon={ChefHat} />
        <StatCard label="Delivery Load"         value={data?.delivery_load ?? "—"}   icon={Bike} />
        <StatCard label="Pending Payments"      value={data?.pending_payments ?? "—"} icon={Wallet} />
        <StatCard label="Today's Revenue"       value={data ? `₹${data.todays_revenue.toFixed(0)}` : "—"} icon={IndianRupee} />
        <StatCard label="Avg Prep Time"         value={data?.avg_prep_minutes != null ? `${data.avg_prep_minutes}m` : "—"} icon={Clock} />
        <StatCard label="Avg Delivery Time"     value={data?.avg_delivery_minutes != null ? `${data.avg_delivery_minutes}m` : "—"} icon={Clock} />
        <StatCard label="Customer Satisfaction" value={data?.customer_satisfaction != null ? `${data.customer_satisfaction.toFixed(1)}★` : "—"} icon={Smile} />
      </div>
      <section className="pt-6 border-t"><h2 className="text-lg font-semibold mb-4">Order pulse</h2><div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[{ label: "Awaiting acceptance", count: live.filter(o => o.status === "pending").length }, { label: "Preparing", count: live.filter(o => o.status === "preparing").length }, { label: "Ready for handover", count: live.filter(o => o.status === "ready").length }, { label: "Active deliveries", count: live.filter(o => o.order_type === "delivery").length }].map(s => <div key={s.label} className="border-l-2 border-primary pl-3 py-2"><p className="text-2xl font-bold">{orders.data ? s.count : "—"}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>)}</div></section>
      <div className="grid lg:grid-cols-2 gap-8 pt-6">
        <section><div className="flex justify-between items-center mb-3"><h2 className="text-lg font-semibold">Orders needing attention</h2><Button asChild size="sm" variant="ghost"><Link to="/dashboard?tab=orders">View all</Link></Button></div>{orders.isLoading ? <p className="text-sm text-muted-foreground">Loading orders…</p> : orders.error ? <p className="text-sm text-destructive">Orders unavailable. <Button size="sm" variant="ghost" onClick={() => orders.refetch()}>Retry</Button></p> : live.length === 0 ? <p className="text-sm text-muted-foreground py-5">No active orders.</p> : <div className="divide-y">{live.slice(0, 6).map(o => <Link key={o.id} to="/dashboard?tab=orders" className="flex justify-between gap-3 py-3 items-center"><div><p className="text-sm font-medium">#{o.id} · {o.customer_name || `Table ${o.table_number}`}</p><p className="text-xs text-muted-foreground capitalize">{o.order_type} · {o.items.length} items · ₹{o.total_price}</p></div><Badge variant="secondary" className="capitalize">{o.status}</Badge></Link>)}</div>}</section>
        <section><div className="flex justify-between items-center mb-3"><h2 className="text-lg font-semibold">Low stock · main branch</h2><Button asChild size="sm" variant="ghost"><Link to="/dashboard?tab=inventory">Inventory</Link></Button></div>{stock.isLoading ? <p className="text-sm text-muted-foreground">Loading stock…</p> : stock.error ? <p className="text-sm text-destructive">Stock unavailable. <Button size="sm" variant="ghost" onClick={() => stock.refetch()}>Retry</Button></p> : low.length === 0 ? <p className="text-sm text-muted-foreground py-5">No low-stock alerts.</p> : <div className="divide-y">{low.slice(0, 6).map(i => <div key={i.id} className="flex justify-between py-3 gap-3"><span className="text-sm">{i.name}</span><span className="text-sm text-destructive">{i.available ?? i.stock} {i.unit} available</span></div>)}</div>}</section>
      </div>
    </div>
  );
}
