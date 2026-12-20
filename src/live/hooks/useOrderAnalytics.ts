// ============================================================================
// useOrderAnalytics — client-side aggregator built on top of fetchOrders().
// ----------------------------------------------------------------------------
// Serves as an authoritative source of derived analytics until every dedicated
// backend endpoint (see src/lib/api/analytics.ts) is live. Everything is
// memoised and computed off a single cached orders fetch.
// TODO(backend-contract): replace client aggregation with the analyticsApi
// endpoints as they come online.
// ============================================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchOrders, type Order } from "@live/lib/orderApi";
import type { QuickRange } from "@live/components/analytics/DateRangeSelector";
import type { DateRange } from "@live/components/common/DateRangePicker";

export interface AnalyticsWindow {
  quick: QuickRange;
  range: DateRange;
  orderType?: "dinein" | "pickup" | "delivery";
  branchId?: string | number;
}

function inRange(o: Order, from?: Date, to?: Date) {
  const t = new Date(o.created_at).getTime();
  if (from && t < from.getTime()) return false;
  if (to && t > to.getTime()) return false;
  return true;
}

function pickPreviousWindow(from?: Date, to?: Date): { pFrom?: Date; pTo?: Date } {
  if (!from || !to) return {};
  const span = to.getTime() - from.getTime();
  return { pFrom: new Date(from.getTime() - span - 1), pTo: new Date(from.getTime() - 1) };
}

function pctDelta(current: number, previous: number): number {
  if (!previous) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

export function useOrderAnalytics(win: AnalyticsWindow) {
  const query = useQuery<Order[]>({
    queryKey: ["analytics", "orders"],
    queryFn: () => fetchOrders(),
    refetchInterval: 60_000,
    staleTime: 30_000,
    retry: (c, e) => (e as Error).message !== "LOGIN_REQUIRED" && c < 2,
  });

  const all = query.data ?? [];

  const derived = useMemo(() => {
    const from = win.range.from;
    const to = win.range.to;
    const { pFrom, pTo } = pickPreviousWindow(from, to);

    const scoped = all.filter((o) => inRange(o, from, to));
    const previous = all.filter((o) => inRange(o, pFrom, pTo));

    const active = scoped.filter((o) => o.status !== "cancelled");
    const prevActive = previous.filter((o) => o.status !== "cancelled");

    // KPIs
    const revenue = active.reduce((s, o) => s + (o.total_price || 0), 0);
    const prevRevenue = prevActive.reduce((s, o) => s + (o.total_price || 0), 0);
    const totalOrders = scoped.length;
    const prevTotalOrders = previous.length;
    const pending = scoped.filter((o) => o.status === "pending").length;
    const completed = scoped.filter((o) => o.status === "completed").length;
    const cancelled = scoped.filter((o) => o.status === "cancelled").length;
    const cancellationRate = totalOrders ? (cancelled / totalOrders) * 100 : 0;
    const aov = active.length ? revenue / active.length : 0;
    const prevAov = prevActive.length ? prevRevenue / prevActive.length : 0;

    // Today / yesterday / week / month convenience buckets
    const now = new Date();
    const startOfDay = new Date(now); startOfDay.setHours(0, 0, 0, 0);
    const yesterday = new Date(startOfDay); yesterday.setDate(yesterday.getDate() - 1);
    const weekStart = new Date(startOfDay); weekStart.setDate(weekStart.getDate() - 6);
    const monthStart = new Date(startOfDay); monthStart.setDate(monthStart.getDate() - 29);

    const sumRevenue = (list: Order[]) =>
      list.filter((o) => o.status !== "cancelled").reduce((s, o) => s + (o.total_price || 0), 0);

    const todayRev = sumRevenue(all.filter((o) => new Date(o.created_at) >= startOfDay));
    const yesterdayRev = sumRevenue(
      all.filter((o) => {
        const d = new Date(o.created_at);
        return d >= yesterday && d < startOfDay;
      })
    );
    const weekRev = sumRevenue(all.filter((o) => new Date(o.created_at) >= weekStart));
    const monthRev = sumRevenue(all.filter((o) => new Date(o.created_at) >= monthStart));

    // Hourly buckets (24)
    const hourly: { label: string; orders: number; revenue: number }[] =
      Array.from({ length: 24 }, (_, h) => ({
        label: `${String(h).padStart(2, "0")}:00`,
        orders: 0,
        revenue: 0,
      }));
    active.forEach((o) => {
      const h = new Date(o.created_at).getHours();
      hourly[h].orders += 1;
      hourly[h].revenue += o.total_price || 0;
    });

    // Daily buckets across current window
    const daysInWindow = from && to
      ? Math.max(1, Math.ceil((to.getTime() - from.getTime()) / 86_400_000))
      : 30;
    const daily: { label: string; orders: number; revenue: number; date: string }[] = [];
    const anchor = to ?? now;
    for (let i = daysInWindow - 1; i >= 0; i--) {
      const d = new Date(anchor); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      daily.push({
        date: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        orders: 0,
        revenue: 0,
      });
    }
    active.forEach((o) => {
      const iso = new Date(o.created_at).toISOString().slice(0, 10);
      const bucket = daily.find((d) => d.date === iso);
      if (bucket) { bucket.orders += 1; bucket.revenue += o.total_price || 0; }
    });

    // Top items & categories (from order items)
    const itemMap = new Map<string, { name: string; qty: number; revenue: number }>();
    active.forEach((o) => {
      o.items?.forEach((it) => {
        const key = it.name || "Unknown";
        const cur = itemMap.get(key) ?? { name: key, qty: 0, revenue: 0 };
        cur.qty += it.quantity || 0;
        cur.revenue += (it.price || 0) * (it.quantity || 0);
        itemMap.set(key, cur);
      });
    });
    const totalItemRevenue = Array.from(itemMap.values()).reduce((s, x) => s + x.revenue, 0);
    const rankedItems = Array.from(itemMap.values())
      .map((x) => ({
        id: x.name, name: x.name, quantity: x.qty, revenue: Math.round(x.revenue),
        share_percent: totalItemRevenue ? (x.revenue / totalItemRevenue) * 100 : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);
    const topItems = rankedItems.slice(0, 10);
    const bottomItems = rankedItems.slice(-10).reverse();

    // Customers (from customer_name+phone)
    const custMap = new Map<string, { name: string; orders: number; spend: number }>();
    active.forEach((o) => {
      const id = (o.customer_phone || o.customer_name || "").toString().trim();
      if (!id) return;
      const cur = custMap.get(id) ?? { name: o.customer_name || o.customer_phone || "Guest", orders: 0, spend: 0 };
      cur.orders += 1;
      cur.spend += o.total_price || 0;
      custMap.set(id, cur);
    });
    const customers = Array.from(custMap.entries()).map(([id, v]) => ({ id, ...v, spend: Math.round(v.spend) }));
    const returningCount = customers.filter((c) => c.orders > 1).length;
    const newCount = customers.length - returningCount;
    const repeatPct = customers.length ? (returningCount / customers.length) * 100 : 0;
    const averageSpend = customers.length ? customers.reduce((s, c) => s + c.spend, 0) / customers.length : 0;
    const topCustomers = [...customers].sort((a, b) => b.spend - a.spend).slice(0, 10);

    // Status breakdown
    const statusMap: Record<string, number> = {};
    scoped.forEach((o) => { statusMap[o.status] = (statusMap[o.status] || 0) + 1; });
    const statusData = Object.entries(statusMap).map(([status, value]) => ({ status, value }));

    return {
      kpis: {
        todayRev, yesterdayRev, weekRev, monthRev,
        revenue, prevRevenue, revenueDelta: pctDelta(revenue, prevRevenue),
        totalOrders, prevTotalOrders, ordersDelta: pctDelta(totalOrders, prevTotalOrders),
        pending, completed, cancelled, cancellationRate,
        aov, prevAov, aovDelta: pctDelta(aov, prevAov),
      },
      series: { hourly, daily },
      rankings: { topItems, bottomItems },
      customers: { list: customers, top: topCustomers, newCount, returningCount, repeatPct, averageSpend },
      status: statusData,
      raw: scoped,
    };
  }, [all, win.range.from, win.range.to]);

  return { ...query, ...derived };
}
