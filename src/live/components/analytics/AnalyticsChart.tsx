import { lazy, Suspense } from "react";
import { Card } from "@live/components/ui/card";
import { Skeleton } from "@live/components/ui/skeleton";
import { EmptyAnalyticsState } from "./EmptyAnalyticsState";
import { cn } from "@live/lib/utils";

// Lazy-load the recharts-heavy body so tabs without charts stay light.
const AnalyticsChartBody = lazy(() => import("./AnalyticsChartBody"));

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

  return (
    <Card className={cn("p-4 shadow-card", className)}>
      {title && <h3 className="font-semibold text-sm mb-3">{title}</h3>}
      {loading ? (
        <Skeleton className="w-full" style={{ height }} />
      ) : isEmpty ? (
        <EmptyAnalyticsState label={emptyLabel} height={height} />
      ) : (
        <div style={{ height }}>
          <Suspense fallback={<Skeleton className="w-full" style={{ height }} />}>
            <AnalyticsChartBody
              kind={kind}
              data={data}
              xKey={xKey}
              series={series}
              height={height}
              valueFormatter={valueFormatter}
            />
          </Suspense>
        </div>
      )}
    </Card>
  );
}
