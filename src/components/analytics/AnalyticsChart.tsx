import { lazy, Suspense, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyAnalyticsState } from "./EmptyAnalyticsState";
import { cn } from "@/lib/utils";

// Lazy-load recharts — keeps landing on analytics fast when tabs are unused.
const Recharts = lazy(() =>
  import("recharts").then((m) => ({
    default: {
      ResponsiveContainer: m.ResponsiveContainer,
      LineChart: m.LineChart, Line: m.Line,
      BarChart: m.BarChart, Bar: m.Bar,
      AreaChart: m.AreaChart, Area: m.Area,
      XAxis: m.XAxis, YAxis: m.YAxis, Tooltip: m.Tooltip,
      CartesianGrid: m.CartesianGrid, Legend: m.Legend,
    } as any,
  }))
);

export type ChartKind = "line" | "bar" | "area";
export interface ChartSeries {
  key: string;
  label: string;
  color?: string;
}

interface Props {
  title?: string;
  kind: ChartKind;
  data: Array<Record<string, string | number>>;
  xKey: string;
  series: ChartSeries[];
  height?: number;
  loading?: boolean;
  emptyLabel?: string;
  valueFormatter?: (v: number) => string;
  className?: string;
}

export function AnalyticsChart({
  title, kind, data, xKey, series,
  height = 240, loading, emptyLabel = "No data yet",
  valueFormatter, className,
}: Props) {
  const isEmpty = !loading && (!data || data.length === 0);
  const palette = useMemo(
    () => ["hsl(24,95%,53%)", "hsl(200,60%,50%)", "hsl(150,50%,45%)", "hsl(280,50%,55%)", "hsl(45,90%,55%)"],
    []
  );

  const body = (
    <Suspense fallback={<Skeleton className="w-full" style={{ height }} />}>
      <Recharts>
        {(R: any) => {
          const Chart = kind === "bar" ? R.BarChart : kind === "area" ? R.AreaChart : R.LineChart;
          return (
            <R.ResponsiveContainer width="100%" height={height}>
              <Chart data={data} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
                <R.CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                <R.XAxis dataKey={xKey} tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                <R.YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <R.Tooltip
                  formatter={valueFormatter ? (v: number) => valueFormatter(v) : undefined}
                  contentStyle={{ fontSize: 12, borderRadius: 6, border: "1px solid hsl(var(--border))" }}
                />
                {series.length > 1 && <R.Legend wrapperStyle={{ fontSize: 11 }} />}
                {series.map((s, i) => {
                  const color = s.color || palette[i % palette.length];
                  if (kind === "bar") return <R.Bar key={s.key} dataKey={s.key} name={s.label} fill={color} radius={[4, 4, 0, 0]} />;
                  if (kind === "area") return <R.Area key={s.key} dataKey={s.key} name={s.label} type="monotone" stroke={color} fill={color} fillOpacity={0.2} strokeWidth={2} />;
                  return <R.Line key={s.key} dataKey={s.key} name={s.label} type="monotone" stroke={color} strokeWidth={2} dot={{ r: 2 }} />;
                })}
              </Chart>
            </R.ResponsiveContainer>
          );
        }}
      </Recharts>
    </Suspense>
  );

  return (
    <Card className={cn("p-4 shadow-card", className)}>
      {title && <h3 className="font-semibold text-sm mb-3">{title}</h3>}
      {loading ? (
        <Skeleton className="w-full" style={{ height }} />
      ) : isEmpty ? (
        <EmptyAnalyticsState label={emptyLabel} height={height} />
      ) : (
        <div style={{ height }}>{body as any}</div>
      )}
    </Card>
  );
}
