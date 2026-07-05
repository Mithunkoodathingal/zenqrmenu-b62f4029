import { Activity, Bike, ChefHat, Clock, IndianRupee, ShoppingBag, Smile, Wallet } from "lucide-react";
import { StatCard } from "@/components/common/StatCard";
import { useDashboardWidgets } from "@/hooks/useDashboardWidgets";

/** Enterprise dashboard overview widgets. Auto-refreshes. */
export default function DashboardWidgets() {
  const { data } = useDashboardWidgets();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-heading">Overview</h1>
        <p className="text-sm text-muted-foreground">Today at a glance — auto-updating every 30 seconds.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <StatCard title="Today's Orders"       value={data?.todays_orders ?? "—"}          icon={<ShoppingBag className="h-4 w-4" />} />
        <StatCard title="Live Orders"          value={data?.live_orders ?? "—"}            icon={<Activity className="h-4 w-4" />} />
        <StatCard title="Kitchen Load"         value={data?.kitchen_load ?? "—"}           icon={<ChefHat className="h-4 w-4" />} />
        <StatCard title="Delivery Load"        value={data?.delivery_load ?? "—"}          icon={<Bike className="h-4 w-4" />} />
        <StatCard title="Pending Payments"     value={data?.pending_payments ?? "—"}       icon={<Wallet className="h-4 w-4" />} />
        <StatCard title="Today's Revenue"      value={data ? `₹${data.todays_revenue.toFixed(0)}` : "—"} icon={<IndianRupee className="h-4 w-4" />} />
        <StatCard title="Avg Prep Time"        value={data?.avg_prep_minutes != null ? `${data.avg_prep_minutes}m` : "—"} icon={<Clock className="h-4 w-4" />} />
        <StatCard title="Avg Delivery Time"    value={data?.avg_delivery_minutes != null ? `${data.avg_delivery_minutes}m` : "—"} icon={<Clock className="h-4 w-4" />} />
        <StatCard title="Customer Satisfaction"value={data?.customer_satisfaction != null ? `${data.customer_satisfaction.toFixed(1)}★` : "—"} icon={<Smile className="h-4 w-4" />} />
      </div>
    </div>
  );
}
