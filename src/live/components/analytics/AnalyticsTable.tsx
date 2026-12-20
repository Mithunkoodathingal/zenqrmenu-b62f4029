import { ReactNode, useMemo, useState } from "react";
import { Card } from "@live/components/ui/card";
import { Skeleton } from "@live/components/ui/skeleton";
import { Button } from "@live/components/ui/button";
import { EmptyAnalyticsState } from "./EmptyAnalyticsState";
import { cn } from "@live/lib/utils";
import { ChevronDown, ChevronUp } from "lucide-react";

export interface AnalyticsColumn<T> {
  key: string;
  header: string;
  render?: (row: T) => ReactNode;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  sortValue?: (row: T) => number | string;
}

interface Props<T> {
  title?: string;
  columns: AnalyticsColumn<T>[];
  rows: T[];
  loading?: boolean;
  emptyLabel?: string;
  maxRows?: number;
  className?: string;
  /** Enable simple windowing when rows exceed maxVisible. */
  maxVisible?: number;
}

export function AnalyticsTable<T>({
  title, columns, rows, loading, emptyLabel = "No data yet",
  maxRows, className, maxVisible = 100,
}: Props<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [showAll, setShowAll] = useState(false);

  const sorted = useMemo(() => {
    let out = maxRows ? rows.slice(0, maxRows) : rows;
    if (sortKey) {
      const col = columns.find((c) => c.key === sortKey);
      const getter = col?.sortValue || ((r: T) => (r as any)[sortKey] as number | string);
      out = [...out].sort((a, b) => {
        const av = getter(a);
        const bv = getter(b);
        if (av === bv) return 0;
        const cmp = av > bv ? 1 : -1;
        return sortDir === "asc" ? cmp : -cmp;
      });
    }
    return out;
  }, [rows, columns, sortKey, sortDir, maxRows]);

  const visible = showAll ? sorted : sorted.slice(0, maxVisible);
  const truncated = sorted.length > maxVisible;

  const body = (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b">
            {columns.map((c) => (
              <th
                key={c.key}
                className={cn(
                  "py-2 px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide",
                  c.align === "right" && "text-right",
                  c.align === "center" && "text-center",
                  c.sortable && "cursor-pointer select-none",
                )}
                onClick={() => {
                  if (!c.sortable) return;
                  if (sortKey === c.key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                  else { setSortKey(c.key); setSortDir("desc"); }
                }}
              >
                <span className="inline-flex items-center gap-1">
                  {c.header}
                  {c.sortable && sortKey === c.key && (
                    sortDir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((row, i) => (
            <tr key={i} className="border-b last:border-0 hover:bg-muted/40 transition-colors">
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cn(
                    "py-2 px-2",
                    c.align === "right" && "text-right tabular-nums",
                    c.align === "center" && "text-center",
                  )}
                >
                  {c.render ? c.render(row) : String((row as any)[c.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {truncated && (
        <div className="mt-2 flex justify-center">
          <Button variant="ghost" size="sm" onClick={() => setShowAll((v) => !v)}>
            {showAll ? `Show first ${maxVisible}` : `Show all ${sorted.length}`}
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <Card className={cn("p-4 shadow-card", className)}>
      {title && <h3 className="font-semibold text-sm mb-3">{title}</h3>}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
        </div>
      ) : rows.length === 0 ? (
        <EmptyAnalyticsState label={emptyLabel} height={140} />
      ) : body}
    </Card>
  );
}
