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
    </div>
  );
}
