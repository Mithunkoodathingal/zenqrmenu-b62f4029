import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Dialog, DialogContent } from "@live/components/ui/dialog";
import { Input } from "@live/components/ui/input";
import { searchApi, type SearchResult } from "@live/lib/api/search";
import { useNavigate } from "@live/router-compat";

export function GlobalSearch({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    if (!q.trim()) { setResults([]); return; }
    const id = setTimeout(async () => {
      setLoading(true);
      try { setResults(await searchApi.query(q)); } finally { setLoading(false); }
    }, 250);
    return () => clearTimeout(id);
  }, [q]);

  const grouped = useMemo(() => {
    const g: Record<string, SearchResult[]> = {};
    results.forEach((r) => { (g[r.entity] ||= []).push(r); });
    return g;
  }, [results]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden">
        <div className="flex items-center gap-2 px-3 border-b">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input autoFocus placeholder="Search orders, customers, payments, receipts…" value={q} onChange={(e) => setQ(e.target.value)} className="border-0 focus-visible:ring-0" />
          <button aria-label="Close" onClick={() => onOpenChange(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          {loading && <div className="p-4 text-sm text-muted-foreground">Searching…</div>}
          {!loading && results.length === 0 && q && <div className="p-4 text-sm text-muted-foreground">No results.</div>}
          {Object.entries(grouped).map(([entity, items]) => (
            <div key={entity}>
              <div className="px-3 py-1.5 text-xs uppercase tracking-wide text-muted-foreground bg-muted/50">{entity.replace("_", " ")}</div>
              {items.map((r) => (
                <button key={`${entity}-${r.id}`} className="w-full text-left px-3 py-2 hover:bg-muted transition-colors" onClick={() => {
                  onOpenChange(false); if (r.url) nav(r.url);
                }}>
                  <div className="text-sm font-medium">{r.title}</div>
                  {r.subtitle && <div className="text-xs text-muted-foreground">{r.subtitle}</div>}
                </button>
              ))}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
