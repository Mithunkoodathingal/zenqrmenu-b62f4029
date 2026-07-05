import { useState } from "react";
import { Plus, Minus, History, ShoppingCart, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DataTable, type Column } from "@/components/common/DataTable";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingOverlay } from "@/components/common/LoadingOverlay";
import {
  useAdjustStock, useDeleteIngredient, useIngredients,
  useInventoryHistory, useInventoryPurchases, useRecordPurchase, useSaveIngredient,
} from "@/hooks/useInventory";
import type { Ingredient, PurchaseRecord, StockAdjustReason } from "@/lib/api/inventory";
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
  const [editing, setEditing] = useState<Ingredient | null>(null);
  const [open, setOpen] = useState(false);
  const [adjustFor, setAdjustFor] = useState<Ingredient | null>(null);
  const [purchaseFor, setPurchaseFor] = useState<Ingredient | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyId, setHistoryId] = useState<Ingredient["id"] | null>(null);
  const history = useInventoryHistory(historyId ?? undefined);
  const purchases = useInventoryPurchases(historyId ?? undefined);

  const lowCount = (data ?? []).filter((i) => i.status === "low_stock").length;
  const outCount = (data ?? []).filter((i) => i.status === "out_of_stock").length;

  const cols: Column<Ingredient>[] = [
    { key: "name", header: "Ingredient", cell: (r) => <span className="font-medium">{r.name}</span> },
    { key: "stock", header: "Stock", cell: (r) => `${r.stock} ${r.unit}` },
    { key: "threshold", header: "Low at", cell: (r) => `${r.low_stock_threshold} ${r.unit}` },
    { key: "status", header: "Status", cell: (r) => <StatusPill s={r.status} /> },
    {
      key: "adjust", header: "Actions",
      cell: (r) => (
        <div className="flex gap-1 flex-wrap">
          <Button size="sm" variant="outline" title="Adjust stock" onClick={(e) => { e.stopPropagation(); setAdjustFor(r); }}>
            <Plus className="h-3 w-3" /><Minus className="h-3 w-3 -ml-0.5" />
          </Button>
          <Button size="sm" variant="outline" title="Record purchase" onClick={(e) => { e.stopPropagation(); setPurchaseFor(r); }}>
            <ShoppingCart className="h-3 w-3" />
          </Button>
          <Button size="sm" variant="ghost" title="History" onClick={(e) => { e.stopPropagation(); setHistoryId(r.id); setHistoryOpen(true); }}>
            <History className="h-3 w-3" />
          </Button>
        </div>
      ),
    },
    {
      key: "manage", header: "", cell: (r) => (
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
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold font-heading">Inventory</h1>
          <p className="text-sm text-muted-foreground">
            Track ingredients, stock levels, and purchase history. Menu items auto-disable when out of stock.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {(lowCount > 0 || outCount > 0) && (
            <div className="flex gap-2 text-xs">
              {outCount > 0 && <span className="px-2 py-1 rounded-full bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300 font-medium">{outCount} out of stock</span>}
              {lowCount > 0 && <span className="px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300 font-medium">{lowCount} low stock</span>}
            </div>
          )}
          <Button variant="hero" onClick={() => { setEditing(null); setOpen(true); }}>
            <Plus className="h-4 w-4 mr-1" /> Add Ingredient
          </Button>
        </div>
      </div>

      {isLoading ? <div className="py-16 text-center text-muted-foreground">Loading…</div>
        : !data?.length ? <EmptyState title="No ingredients yet" description="Add ingredients to enable stock tracking." icon={<Package className="h-5 w-5 text-muted-foreground" />} />
        : <DataTable columns={cols} rows={data} rowKey={(r) => r.id} />}

      <IngredientDialog open={open} onOpenChange={setOpen} ingredient={editing} onSave={(payload) =>
        save.mutateAsync({ id: editing?.id, payload }).then(() => { notify.success("Saved"); setOpen(false); }).catch((e) => notify.error("Failed", e))
      } />

      <AdjustDialog ingredient={adjustFor} onClose={() => setAdjustFor(null)} />
      <PurchaseDialog ingredient={purchaseFor} onClose={() => setPurchaseFor(null)} />

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Ingredient history</DialogTitle></DialogHeader>
          <Tabs defaultValue="stock">
            <TabsList>
              <TabsTrigger value="stock">Stock changes</TabsTrigger>
              <TabsTrigger value="purchases">Purchases</TabsTrigger>
            </TabsList>
            <TabsContent value="stock">
              <div className="max-h-[60vh] overflow-y-auto space-y-2">
                {history.data?.length ? history.data.map((h) => (
                  <Card key={h.id} className="p-3 flex justify-between text-sm">
                    <div>
                      <div className="font-medium">{h.ingredient_name}</div>
                      <div className="text-xs text-muted-foreground">{new Date(h.created_at).toLocaleString()} · {h.user ?? "system"}</div>
                      {h.reason && <div className="text-xs mt-1"><span className="font-medium capitalize">{h.reason}</span>{h.note ? ` — ${h.note}` : ""}</div>}
                    </div>
                    <div className={`font-semibold ${h.delta >= 0 ? "text-green-600" : "text-red-600"}`}>{h.delta >= 0 ? "+" : ""}{h.delta}</div>
                  </Card>
                )) : <p className="text-sm text-muted-foreground py-4 text-center">No entries.</p>}
              </div>
            </TabsContent>
            <TabsContent value="purchases">
              <div className="max-h-[60vh] overflow-y-auto space-y-2">
                {purchases.data?.length ? purchases.data.map((p) => (
                  <Card key={p.id} className="p-3 flex justify-between text-sm">
                    <div>
                      <div className="font-medium">{p.ingredient_name} · {p.quantity}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(p.purchased_at).toLocaleDateString()}
                        {p.supplier && ` · ${p.supplier}`}
                        {p.invoice_no && ` · Inv ${p.invoice_no}`}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">₹{p.total_cost.toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">₹{p.unit_cost.toFixed(2)}/unit</div>
                    </div>
                  </Card>
                )) : <p className="text-sm text-muted-foreground py-4 text-center">No purchases yet.</p>}
              </div>
            </TabsContent>
          </Tabs>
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

const REASONS: StockAdjustReason[] = ["restock", "waste", "correction", "consumed", "other"];

function AdjustDialog({ ingredient, onClose }: { ingredient: Ingredient | null; onClose: () => void }) {
  const [delta, setDelta] = useState(0);
  const [reason, setReason] = useState<StockAdjustReason>("restock");
  const [note, setNote] = useState("");
  const mut = useAdjustStock();
  if (!ingredient) return null;
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Adjust stock — {ingredient.name}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="text-sm text-muted-foreground">Current stock: <span className="font-semibold text-foreground">{ingredient.stock} {ingredient.unit}</span></div>
          <div>
            <Label>Delta (positive to add, negative to remove)</Label>
            <Input type="number" value={delta} onChange={(e) => setDelta(Number(e.target.value))} />
          </div>
          <div>
            <Label>Reason</Label>
            <select className="w-full border rounded-md h-10 px-2 bg-background capitalize" value={reason} onChange={(e) => setReason(e.target.value as StockAdjustReason)}>
              {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <Label>Note (optional)</Label>
            <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. spoiled tomatoes" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button variant="hero" disabled={!delta} onClick={async () => {
            try {
              await mut.mutateAsync({ id: ingredient.id, delta, reason, note: note || undefined });
              notify.success("Stock updated");
              onClose();
            } catch (e) { notify.error("Failed", e as Error); }
          }}>Apply</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PurchaseDialog({ ingredient, onClose }: { ingredient: Ingredient | null; onClose: () => void }) {
  const [f, setF] = useState<Partial<PurchaseRecord>>({ quantity: 1, unit_cost: 0, purchased_at: new Date().toISOString().slice(0,10) });
  const mut = useRecordPurchase();
  if (!ingredient) return null;
  const total = (Number(f.quantity) || 0) * (Number(f.unit_cost) || 0);
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Record purchase — {ingredient.name}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Quantity ({ingredient.unit})</Label><Input type="number" value={f.quantity ?? 0} onChange={(e) => setF({ ...f, quantity: Number(e.target.value) })} /></div>
            <div><Label>Unit cost (₹)</Label><Input type="number" value={f.unit_cost ?? 0} onChange={(e) => setF({ ...f, unit_cost: Number(e.target.value) })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Supplier</Label><Input value={f.supplier ?? ""} onChange={(e) => setF({ ...f, supplier: e.target.value })} /></div>
            <div><Label>Invoice #</Label><Input value={f.invoice_no ?? ""} onChange={(e) => setF({ ...f, invoice_no: e.target.value })} /></div>
          </div>
          <div><Label>Purchased on</Label><Input type="date" value={f.purchased_at?.slice(0,10) ?? ""} onChange={(e) => setF({ ...f, purchased_at: e.target.value })} /></div>
          <div className="text-sm bg-muted/50 rounded p-2 flex justify-between"><span>Total</span><span className="font-semibold">₹{total.toFixed(2)}</span></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button variant="hero" disabled={!f.quantity || !f.unit_cost} onClick={async () => {
            try {
              await mut.mutateAsync({ id: ingredient.id, payload: { ...f, total_cost: total } });
              notify.success("Purchase recorded — stock updated");
              onClose();
            } catch (e) { notify.error("Failed", e as Error); }
          }}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
