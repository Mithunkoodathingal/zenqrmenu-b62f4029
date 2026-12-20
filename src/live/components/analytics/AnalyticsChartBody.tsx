import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from "recharts";
import type { ChartKind, ChartSeries } from "./AnalyticsChart";

interface Props {
  kind: ChartKind;
  data: Array<Record<string, string | number>>;
  xKey: string;
  series: ChartSeries[];
  height: number;
  valueFormatter?: (v: number) => string;
}

const PALETTE = ["var(--primary)", "var(--chart-2)", "var(--success)", "var(--chart-3)", "var(--saffron)"];

export default function AnalyticsChartBody({ kind, data, xKey, series, height, valueFormatter }: Props) {
  const Chart: any = kind === "bar" ? BarChart : kind === "area" ? AreaChart : LineChart;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <Chart data={data} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
        <XAxis dataKey={xKey} tick={{ fontSize: 10 }} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
        <Tooltip
          formatter={valueFormatter ? (v: number) => valueFormatter(v) : undefined}
          contentStyle={{ fontSize: 12, borderRadius: 6, border: "1px solid var(--border)" }}
        />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
        {series.map((s, i) => {
          const color = s.color || PALETTE[i % PALETTE.length];
          if (kind === "bar") return <Bar key={s.key} dataKey={s.key} name={s.label} fill={color} radius={[4, 4, 0, 0]} />;
          if (kind === "area") return <Area key={s.key} dataKey={s.key} name={s.label} type="monotone" stroke={color} fill={color} fillOpacity={0.2} strokeWidth={2} />;
          return <Line key={s.key} dataKey={s.key} name={s.label} type="monotone" stroke={color} strokeWidth={2} dot={{ r: 2 }} />;
        })}
      </Chart>
    </ResponsiveContainer>
  );
}
