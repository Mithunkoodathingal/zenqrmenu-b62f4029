import { useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@live/components/ui/tabs";
import { Card } from "@live/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { Label } from "@live/components/ui/label";
import {
  IndianRupee, ShoppingCart, Clock, CheckCircle, XCircle, TrendingUp,
  RefreshCcw, Star, Bike,
} from "lucide-react";
import {
  KPIGrid, MetricCard, AnalyticsChart, AnalyticsTable, FilterToolbar,
  DateRangeSelector, ExportDialog, EmptyAnalyticsState, type QuickRange,
  type AnalyticsColumn,
} from "@live/components/analytics";
import { useOrderAnalytics } from "@live/hooks/useOrderAnalytics";

const inr = (v: number) => `₹${Math.round(v).toLocaleString("en-IN")}`;

export default function BIDashboard() {
  const [quick, setQuick] = useState<QuickRange>("7d");
  const to = new Date();
  const defaultFrom = new Date(); defaultFrom.setDate(defaultFrom.getDate() - 6);
  const [range, setRange] = useState<{ from?: Date; to?: Date }>({ from: defaultFrom, to });
  const [orderType, setOrderType] = useState<string>("all");
  const [branch, setBranch] = useState<string>("all");

  const { isLoading, kpis, series, rankings, customers, status, raw } =
    useOrderAnalytics({ quick, range, orderType: orderType === "all" ? undefined : (orderType as any) });

  const hourlyChart = useMemo(
    () => series?.hourly.map((h) => ({ label: h.label, orders: h.orders, revenue: h.revenue })) ?? [],
    [series]
  );
  const dailyChart = useMemo(
    () => series?.daily.map((d) => ({ label: d.label, orders: d.orders, revenue: d.revenue })) ?? [],
    [series]
  );
  const statusChart = useMemo(
    () => status?.map((s) => ({ label: s.status, count: s.value })) ?? [],
    [status]
  );

  const topItemCols: AnalyticsColumn<any>[] = [
    { key: "name", header: "Item" },
    { key: "quantity", header: "Qty", align: "right", sortable: true },
    { key: "revenue", header: "Revenue", align: "right", sortable: true, render: (r) => inr(r.revenue) },
    { key: "share_percent", header: "Share", align: "right", render: (r) => `${r.share_percent.toFixed(1)}%` },
  ];

  const topCustCols: AnalyticsColumn<any>[] = [
    { key: "name", header: "Customer" },
    { key: "orders", header: "Orders", align: "right", sortable: true },
    { key: "spend", header: "Spend", align: "right", sortable: true, render: (r) => inr(r.spend) },
  ];

  const staffCols: AnalyticsColumn<any>[] = [
    { key: "name", header: "Staff" },
    { key: "role", header: "Role" },
    { key: "orders_handled", header: "Orders", align: "right" },
    { key: "shift_utilization_percent", header: "Utilization", align: "right", render: (r) => `${r.shift_utilization_percent}%` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold font-heading">Business Intelligence</h1>
          <p className="text-sm text-muted-foreground">Executive metrics, trends & operational insights.</p>
        </div>
        <ExportDialog defaultType="sales" filters={{
          from: range.from?.toISOString(),
          to: range.to?.toISOString(),
        }} />
      </div>

      <FilterToolbar>
        <DateRangeSelector quick={quick} onQuickChange={setQuick} range={range} onRangeChange={setRange} />
        <div className="flex items-center gap-2 ml-auto">
          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground">Type</Label>
            <Select value={orderType} onValueChange={setOrderType}>
              <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="dinein">Dine-in</SelectItem>
                <SelectItem value="pickup">Pickup</SelectItem>
                <SelectItem value="delivery">Delivery</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground">Branch</Label>
            <Select value={branch} onValueChange={setBranch}>
              <SelectTrigger className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {/* TODO(backend-contract): populate branches from useBranches() */}
              </SelectContent>
            </Select>
          </div>
        </div>
      </FilterToolbar>

      <Tabs defaultValue="executive" className="space-y-4">
        <div className="overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0">
          <TabsList className="inline-flex w-max">
            <TabsTrigger value="executive">Executive</TabsTrigger>
            <TabsTrigger value="sales">Sales</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
            <TabsTrigger value="delivery">Delivery</TabsTrigger>
            <TabsTrigger value="kitchen">Kitchen</TabsTrigger>
            <TabsTrigger value="refunds">Refunds</TabsTrigger>
            <TabsTrigger value="coupons">Coupons</TabsTrigger>
            <TabsTrigger value="staff">Staff</TabsTrigger>
          </TabsList>
        </div>

        {/* Executive */}
        <TabsContent value="executive" className="space-y-4">
          <KPIGrid>
            <MetricCard label="Today's Revenue" value={inr(kpis?.todayRev ?? 0)} icon={IndianRupee} loading={isLoading}
              sparkline={dailyChart.slice(-14).map((d) => d.revenue)} />
            <MetricCard label="Yesterday" value={inr(kpis?.yesterdayRev ?? 0)} icon={IndianRupee} loading={isLoading} />
            <MetricCard label="7-Day Revenue" value={inr(kpis?.weekRev ?? 0)} icon={IndianRupee} loading={isLoading} />
            <MetricCard label="30-Day Revenue" value={inr(kpis?.monthRev ?? 0)} icon={IndianRupee} loading={isLoading} />
            <MetricCard label="Range Revenue" value={inr(kpis?.revenue ?? 0)} icon={TrendingUp} loading={isLoading}
              deltaPercent={kpis?.revenueDelta} />
            <MetricCard label="Total Orders" value={kpis?.totalOrders ?? 0} icon={ShoppingCart} loading={isLoading}
              deltaPercent={kpis?.ordersDelta} />
            <MetricCard label="Pending" value={kpis?.pending ?? 0} icon={Clock} loading={isLoading} />
            <MetricCard label="Completed" value={kpis?.completed ?? 0} icon={CheckCircle} loading={isLoading} />
            <MetricCard label="Cancelled" value={kpis?.cancelled ?? 0} icon={XCircle} loading={isLoading}
              deltaPercent={kpis?.cancellationRate} invertTrend hint="% of total" />
            <MetricCard label="Avg. Order Value" value={inr(kpis?.aov ?? 0)} icon={IndianRupee} loading={isLoading}
              deltaPercent={kpis?.aovDelta} />
            <MetricCard label="Avg. Prep Time" value="—" hint="TODO(backend-contract)" icon={Clock} empty />
            <MetricCard label="Avg. Delivery Time" value="—" hint="TODO(backend-contract)" icon={Bike} empty />
            <MetricCard label="Total Refunds" value="—" hint="TODO(backend-contract)" icon={RefreshCcw} empty />
            <MetricCard label="Refund Rate" value="—" hint="TODO(backend-contract)" icon={RefreshCcw} empty />
            <MetricCard label="Customer Satisfaction" value="—" hint="TODO(backend-contract)" icon={Star} empty />
          </KPIGrid>

          <div className="grid lg:grid-cols-2 gap-4">
            <AnalyticsChart title="Revenue Trend" kind="area" data={dailyChart} xKey="label"
              series={[{ key: "revenue", label: "Revenue" }]} loading={isLoading}
              valueFormatter={(v) => inr(v)} />
            <AnalyticsChart title="Orders Trend" kind="bar" data={dailyChart} xKey="label"
              series={[{ key: "orders", label: "Orders" }]} loading={isLoading} />
          </div>
        </TabsContent>

        {/* Sales */}
        <TabsContent value="sales" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <AnalyticsChart title="Hourly Sales" kind="bar" data={hourlyChart} xKey="label"
              series={[{ key: "revenue", label: "Revenue" }]} loading={isLoading} valueFormatter={inr} />
            <AnalyticsChart title="Daily Sales" kind="line" data={dailyChart} xKey="label"
              series={[{ key: "revenue", label: "Revenue" }]} loading={isLoading} valueFormatter={inr} />
            <AnalyticsChart title="Daily Orders" kind="area" data={dailyChart} xKey="label"
              series={[{ key: "orders", label: "Orders" }]} loading={isLoading} />
            <AnalyticsChart title="Hourly Orders" kind="line" data={hourlyChart} xKey="label"
              series={[{ key: "orders", label: "Orders" }]} loading={isLoading} />
          </div>
        </TabsContent>

        {/* Orders */}
        <TabsContent value="orders" className="space-y-4">
          <KPIGrid>
            <MetricCard label="Total" value={kpis?.totalOrders ?? 0} loading={isLoading} />
            <MetricCard label="Pending" value={kpis?.pending ?? 0} loading={isLoading} />
            <MetricCard label="Completed" value={kpis?.completed ?? 0} loading={isLoading} />
            <MetricCard label="Cancelled" value={kpis?.cancelled ?? 0} loading={isLoading} />
            <MetricCard label="Cancellation Rate" value={`${kpis?.cancellationRate?.toFixed(1) ?? 0}%`} loading={isLoading} invertTrend deltaPercent={kpis?.cancellationRate} />
          </KPIGrid>
          <div className="grid lg:grid-cols-2 gap-4">
            <AnalyticsChart title="Peak Hours" kind="bar" data={hourlyChart} xKey="label"
              series={[{ key: "orders", label: "Orders" }]} loading={isLoading} />
            <AnalyticsChart title="Order Status" kind="bar" data={statusChart} xKey="label"
              series={[{ key: "count", label: "Orders" }]} loading={isLoading} />
          </div>
          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-2">Kitchen SLA / Timeline</h3>
            <EmptyAnalyticsState label="TODO(backend-contract): kitchen SLA feed" height={100} />
          </Card>
        </TabsContent>

        {/* Revenue */}
        <TabsContent value="revenue" className="space-y-4">
          <KPIGrid>
            <MetricCard label="Gross Revenue" value={inr(kpis?.revenue ?? 0)} loading={isLoading} />
            <MetricCard label="Net Revenue" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Tax Collected" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Tips" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Delivery Charges" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Packing Charges" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Discounts" value="—" empty hint="TODO(backend-contract)" />
          </KPIGrid>
          <div className="grid lg:grid-cols-2 gap-4">
            <AnalyticsChart title="Revenue by Order Type" kind="bar"
              data={(() => {
                const map: Record<string, number> = { dinein: 0, pickup: 0, delivery: 0 };
                (raw ?? []).forEach((o) => {
                  // TODO(backend-contract): order_type not in current Order type — bucket by table presence.
                  const t = o.table ? "dinein" : "pickup";
                  map[t] = (map[t] || 0) + (o.total_price || 0);
                });
                return Object.entries(map).map(([k, v]) => ({ label: k, revenue: Math.round(v) }));
              })()}
              xKey="label" series={[{ key: "revenue", label: "Revenue" }]} loading={isLoading}
              valueFormatter={inr} />
            <Card className="p-4">
              <h3 className="font-semibold text-sm mb-2">Payment Method / Gateway Split</h3>
              <EmptyAnalyticsState label="TODO(backend-contract): payment method breakdown" height={180} />
            </Card>
          </div>
        </TabsContent>

        {/* Menu */}
        <TabsContent value="menu" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <AnalyticsTable title="Top 10 Items" columns={topItemCols} rows={rankings?.topItems ?? []} loading={isLoading} />
            <AnalyticsTable title="Bottom 10 Items" columns={topItemCols} rows={rankings?.bottomItems ?? []} loading={isLoading} />
          </div>
          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-2">Top Add-ons</h3>
            <EmptyAnalyticsState label="TODO(backend-contract): add-on aggregation" height={120} />
          </Card>
        </TabsContent>

        {/* Customers */}
        <TabsContent value="customers" className="space-y-4">
          <KPIGrid>
            <MetricCard label="New Customers" value={customers?.newCount ?? 0} loading={isLoading} />
            <MetricCard label="Returning" value={customers?.returningCount ?? 0} loading={isLoading} />
            <MetricCard label="Repeat Rate" value={`${customers?.repeatPct?.toFixed(1) ?? 0}%`} loading={isLoading} />
            <MetricCard label="Average Spend" value={inr(customers?.averageSpend ?? 0)} loading={isLoading} />
            <MetricCard label="Lifetime Value" value="—" empty hint="TODO(backend-contract)" />
          </KPIGrid>
          <AnalyticsTable title="Top Customers" columns={topCustCols} rows={customers?.top ?? []} loading={isLoading} />
        </TabsContent>

        {/* Delivery */}
        <TabsContent value="delivery" className="space-y-4">
          <KPIGrid>
            <MetricCard label="Avg. Delivery Time" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Avg. Distance" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Success Rate" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Late Deliveries" value="—" empty hint="TODO(backend-contract)" invertTrend />
            <MetricCard label="Delivery Revenue" value="—" empty hint="TODO(backend-contract)" />
          </KPIGrid>
          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-2">Delivery Partner Performance</h3>
            <EmptyAnalyticsState label="TODO(backend-contract): partner scoreboard" height={180} />
          </Card>
        </TabsContent>

        {/* Kitchen */}
        <TabsContent value="kitchen" className="space-y-4">
          <KPIGrid>
            <MetricCard label="Avg. Prep Time" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Queue Length" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Utilization" value="—" empty hint="TODO(backend-contract)" />
          </KPIGrid>
          <div className="grid lg:grid-cols-2 gap-4">
            <Card className="p-4">
              <h3 className="font-semibold text-sm mb-2">Fastest Orders</h3>
              <EmptyAnalyticsState label="TODO(backend-contract)" height={140} />
            </Card>
            <Card className="p-4">
              <h3 className="font-semibold text-sm mb-2">Slowest Orders</h3>
              <EmptyAnalyticsState label="TODO(backend-contract)" height={140} />
            </Card>
          </div>
        </TabsContent>

        {/* Refunds */}
        <TabsContent value="refunds" className="space-y-4">
          <KPIGrid>
            <MetricCard label="Total Refunded" value="—" empty hint="TODO(backend-contract)" invertTrend />
            <MetricCard label="Full Refunds" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Partial" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Failed" value="—" empty hint="TODO(backend-contract)" invertTrend />
          </KPIGrid>
          <div className="grid lg:grid-cols-2 gap-4">
            <Card className="p-4">
              <h3 className="font-semibold text-sm mb-2">Refunds by Reason</h3>
              <EmptyAnalyticsState label="TODO(backend-contract)" height={180} />
            </Card>
            <Card className="p-4">
              <h3 className="font-semibold text-sm mb-2">Refunds by Gateway</h3>
              <EmptyAnalyticsState label="TODO(backend-contract)" height={180} />
            </Card>
          </div>
        </TabsContent>

        {/* Coupons */}
        <TabsContent value="coupons" className="space-y-4">
          <KPIGrid>
            <MetricCard label="Coupon Usage" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Redemption Rate" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Revenue Generated" value="—" empty hint="TODO(backend-contract)" />
            <MetricCard label="Discount Given" value="—" empty hint="TODO(backend-contract)" invertTrend />
          </KPIGrid>
          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-2">Top Performing Coupons</h3>
            <EmptyAnalyticsState label="TODO(backend-contract)" height={180} />
          </Card>
        </TabsContent>

        {/* Staff */}
        <TabsContent value="staff" className="space-y-4">
          <AnalyticsTable title="Staff Performance" columns={staffCols} rows={[]} loading={isLoading}
            emptyLabel="TODO(backend-contract): staff scoreboard" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
