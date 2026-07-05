import { useState } from "react";
import { Plus, Minus, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DataTable, type Column } from "@/components/common/DataTable";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingOverlay } from "@/components/common/LoadingOverlay";
import { useAdjustStock, useDeleteIngredient, useIngredients, useInventoryHistory, useSaveIngredient } from "@/hooks/useInventory";
import type { Ingredient } from "@/lib/api/inventory";
import { notify } from "@/lib/notify";

function StatusPill({ s }: { s: Ingredient["status"] }) {
  const cls =
    s === "in_stock" ? "bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300"
    : s === "low_stock" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300"
    : "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300";
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>{s.replace("_", " ")}</span>;
}

export default function InventoryManager() {
  const { data, isLoading, isError, refetch, isFetching } = useIngredients();
  const save = useSaveIngredient();
  const del = useDeleteIngredient();
  const adjust = useAdjustStock();
  const [editing, setEditing] = useState<Ingredient | null>(null);
  const [open, setOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyId, setHistoryId] = useState<Ingredient["id"] | null>(null);
  const history = useInventoryHistory(historyId ?? undefined);

  const cols: Column<Ingredient>[] = [
    { key: "name", header: "Ingredient", cell: (r) => <span className="font-medium">{r.name}</span> },
    { key: "stock", header: "Stock", cell: (r) => `${r.stock} ${r.unit}` },
    { key: "threshold", header: "Low at", cell: (r) => `${r.low_stock_threshold} ${r.unit}` },
    { key: "status", header: "Status", cell: (r) => <StatusPill s={r.status} /> },
    {
      key: "adjust", header: "Adjust",
      cell: (r) => (
        <div className="flex gap-1">
          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); adjust.mutate({ id: r.id, delta: 1 }); }}><Plus className="h-3 w-3" /></Button>
          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); adjust.mutate({ id: r.id, delta: -1 }); }}><Minus className="h-3 w-3" /></Button>
          <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setHistoryId(r.id); setHistoryOpen(true); }}><History className="h-3 w-3" /></Button>
        </div>
      ),
    },
    {
      key: "actions", header: "", cell: (r) => (
        <div className="flex gap-1 justify-end">
          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setEditing(r); setOpen(true); }}>Edit</Button>
          <Button size="sm" variant="destructive" onClick={async (e) => {
            e.stopPropagation();
            if (!confirm("Delete this ingredient?")) return;
            try { await del.mutateAsync(r.id); notify.success("Deleted"); } catch (err) { notify.error("Failed", err as Error); }
          }}>Delete</Button>
        </div>
      ),
    },
  ];

  if (isError) return <ErrorState title="Failed to load inventory" onRetry={() => refetch()} />;

  return (
    <div className="relative space-y-4">
      {isFetching && <LoadingOverlay />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-heading">Inventory</h1>
          <p className="text-sm text-muted-foreground">Track ingredients, stock levels, and auto-disable menu items when out of stock.</p>
        </div>
        <Button variant="hero" onClick={() => { setEditing(null); setOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Ingredient
        </Button>
      </div>

      {isLoading ? <div className="py-16 text-center text-muted-foreground">Loading…</div>
        : !data?.length ? <EmptyState title="No ingredients yet" description="Add ingredients to enable stock tracking." />
        : <DataTable columns={cols} rows={data} rowKey={(r) => r.id} />}

      <IngredientDialog open={open} onOpenChange={setOpen} ingredient={editing} onSave={(payload) =>
        save.mutateAsync({ id: editing?.id, payload }).then(() => { notify.success("Saved"); setOpen(false); }).catch((e) => notify.error("Failed", e))
      } />

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Stock history</DialogTitle></DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto space-y-2">
            {history.data?.length ? history.data.map((h) => (
              <Card key={h.id} className="p-3 flex justify-between text-sm">
                <div>
                  <div className="font-medium">{h.ingredient_name}</div>
                  <div className="text-xs text-muted-foreground">{new Date(h.created_at).toLocaleString()} · {h.user ?? "system"}</div>
                  {h.reason && <div className="text-xs mt-1">{h.reason}</div>}
                </div>
                <div className={`font-semibold ${h.delta >= 0 ? "text-green-600" : "text-red-600"}`}>{h.delta >= 0 ? "+" : ""}{h.delta}</div>
              </Card>
            )) : <p className="text-sm text-muted-foreground">No entries.</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function IngredientDialog({ open, onOpenChange, ingredient, onSave }: {
  open: boolean; onOpenChange: (v: boolean) => void;
  ingredient: Ingredient | null; onSave: (p: Partial<Ingredient>) => void;
}) {
  const [form, setForm] = useState<Partial<Ingredient>>(ingredient ?? { unit: "kg", stock: 0, low_stock_threshold: 5 });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{ingredient ? "Edit" : "Add"} Ingredient</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Name</Label><Input value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="grid grid-cols-3 gap-2">
            <div><Label>Stock</Label><Input type="number" value={form.stock ?? 0} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></div>
            <div><Label>Unit</Label><Input value={form.unit ?? ""} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
            <div><Label>Low at</Label><Input type="number" value={form.low_stock_threshold ?? 0} onChange={(e) => setForm({ ...form, low_stock_threshold: Number(e.target.value) })} /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="hero" onClick={() => onSave(form)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
