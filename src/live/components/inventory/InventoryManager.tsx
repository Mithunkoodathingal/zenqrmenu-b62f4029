import { useMemo, useState } from "react";
import { Plus, Minus, History, ShoppingCart, Package, Lock, AlertTriangle, Building2, Pencil, Trash2 } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Card } from "@live/components/ui/card";
import { Badge } from "@live/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@live/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@live/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { EmptyState } from "@live/components/common/EmptyState";
import { ErrorState } from "@live/components/common/ErrorState";
import {
  useAdjustStock, useDeleteIngredient, useIngredients, useInventoryHistory, useInventoryPurchases,
  useRecordPurchase, useSaveIngredient, useStockReservations,
} from "@live/hooks/useInventory";
import { useBranches } from "@live/context/BranchContext";
import type { Ingredient, InventoryHistoryEntry, LedgerKind, StockAdjustReason } from "@live/lib/api/inventory";
import { notify } from "@live/lib/notify";

const UNITS = ["kg", "g", "L", "ml", "pcs", "dozen", "pack"];
const fmt = (n: number | undefined) => (n === undefined ? "—" : Number(n.toFixed(3)).toString());

function StatusPill({ s }: { s: Ingredient["status"] }) {
  const v = s === "in_stock" ? "secondary" : s === "low_stock" ? "outline" : "destructive";
  const label = s === "in_stock" ? "In stock" : s === "low_stock" ? "Low" : "Out";
  return <Badge variant={v} className={s === "low_stock" ? "border-primary text-primary" : undefined}>{label}</Badge>;
}

const KIND_LABEL: Record<LedgerKind, string> = {
  adjustment: "Adjustment", purchase: "Purchase", reserve: "Held for order", release: "Released", deduct: "Used by order", opening: "Opening stock",
};

export default function InventoryManager() {
  const { activeBranch } = useBranches();
  const { data, isLoading, isError, refetch } = useIngredients();
  const del = useDeleteIngredient();
  const [editing, setEditing] = useState<Ingredient | null | "new">(null);
  const [adjustFor, setAdjustFor] = useState<Ingredient | null>(null);
  const [purchaseFor, setPurchaseFor] = useState<Ingredient | null>(null);
  const [historyFor, setHistoryFor] = useState<Ingredient | null>(null);
  const [search, setSearch] = useState("");

  const rows = useMemo(() => (data ?? []).filter((i) => i.name.toLowerCase().includes(search.toLowerCase())), [data, search]);
  const low = (data ?? []).filter((i) => i.status === "low_stock").length;
  const out = (data ?? []).filter((i) => i.status === "out_of_stock").length;
  const value = (data ?? []).reduce((s, i) => s + (i.stock || 0) * (i.unit_cost || 0), 0);

  if (isError) return <ErrorState title="Failed to load inventory" onRetry={() => refetch()} />;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold font-heading">Inventory</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5" /> Stock at <span className="font-medium text-foreground">{activeBranch?.name ?? "your restaurant"}</span>
            — switch branch with the selector above.
          </p>
        </div>
        <Button variant="hero" onClick={() => setEditing("new")}><Plus className="h-4 w-4 mr-1" /> Add ingredient</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4"><p className="text-xs text-muted-foreground">Ingredients</p><p className="text-2xl font-bold">{data?.length ?? 0}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted-foreground">Low stock</p><p className="text-2xl font-bold text-primary">{low}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted-foreground">Out of stock</p><p className="text-2xl font-bold text-destructive">{out}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted-foreground">Stock value</p><p className="text-2xl font-bold">₹{value.toFixed(0)}</p></Card>
      </div>

      <Tabs defaultValue="stock">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="stock">Stock</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="purchases">Purchases</TabsTrigger>
          <TabsTrigger value="held">Held for orders</TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="space-y-3">
          <Input placeholder="Search ingredients" value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />
          {isLoading ? <p className="py-12 text-center text-muted-foreground">Loading…</p>
            : !rows.length ? <EmptyState title="No ingredients yet" description="Add ingredients, then link them to dishes under Recipes." icon={<Package className="h-5 w-5 text-muted-foreground" />} />
            : (
              <Card className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                    <tr>
                      <th className="p-3">Ingredient</th><th className="p-3 text-right">On hand</th><th className="p-3 text-right">Held</th>
                      <th className="p-3 text-right">Available</th><th className="p-3 text-right">Low at</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.id} className="border-t">
                        <td className="p-3">
                          <div className="font-medium">{r.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {r.unit_cost ? `₹${r.unit_cost}/${r.unit}` : "No cost set"}
                            {r.linked_menu_item_ids?.length ? ` · in ${r.linked_menu_item_ids.length} recipe${r.linked_menu_item_ids.length > 1 ? "s" : ""}` : ""}
                          </div>
                        </td>
                        <td className="p-3 text-right tabular-nums">{fmt(r.stock)} {r.unit}</td>
                        <td className="p-3 text-right tabular-nums text-muted-foreground">{r.reserved ? `${fmt(r.reserved)} ${r.unit}` : "—"}</td>
                        <td className="p-3 text-right tabular-nums font-semibold">{fmt(r.available ?? r.stock)} {r.unit}</td>
                        <td className="p-3 text-right tabular-nums text-muted-foreground">{fmt(r.low_stock_threshold)} {r.unit}</td>
                        <td className="p-3"><StatusPill s={r.status} /></td>
                        <td className="p-3">
                          <div className="flex gap-1 justify-end">
                            <Button size="sm" variant="outline" aria-label={`Adjust ${r.name}`} onClick={() => setAdjustFor(r)}><Plus className="h-3 w-3" /><Minus className="h-3 w-3 -ml-0.5" /></Button>
                            <Button size="sm" variant="outline" aria-label={`Record purchase of ${r.name}`} onClick={() => setPurchaseFor(r)}><ShoppingCart className="h-3 w-3" /></Button>
                            <Button size="sm" variant="ghost" aria-label={`History of ${r.name}`} onClick={() => setHistoryFor(r)}><History className="h-3 w-3" /></Button>
                            <Button size="sm" variant="ghost" aria-label={`Edit ${r.name}`} onClick={() => setEditing(r)}><Pencil className="h-3 w-3" /></Button>
                            <Button size="sm" variant="ghost" aria-label={`Delete ${r.name}`} onClick={async () => {
                              if (!confirm(`Delete ${r.name}? Its history stays in the ledger.`)) return;
                              try { await del.mutateAsync(r.id); notify.success("Ingredient deleted"); } catch (err) { notify.error("Couldn't delete", err as Error); }
                            }}><Trash2 className="h-3 w-3" /></Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}
        </TabsContent>

        <TabsContent value="history"><LedgerList /></TabsContent>
        <TabsContent value="purchases"><PurchaseList /></TabsContent>
        <TabsContent value="held"><HeldList /></TabsContent>
      </Tabs>

      {editing && <IngredientDialog key={editing === "new" ? "new" : String(editing.id)} ingredient={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      {adjustFor && <AdjustDialog key={String(adjustFor.id)} ingredient={adjustFor} onClose={() => setAdjustFor(null)} />}
      {purchaseFor && <PurchaseDialog key={String(purchaseFor.id)} ingredient={purchaseFor} onClose={() => setPurchaseFor(null)} />}
      <Dialog open={!!historyFor} onOpenChange={(v) => !v && setHistoryFor(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>History — {historyFor?.name}</DialogTitle></DialogHeader>
          {historyFor && <LedgerList ingredientId={historyFor.id} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LedgerRow({ h }: { h: InventoryHistoryEntry }) {
  const kind = (h.kind ?? "adjustment") as LedgerKind;
  const qtyLabel = kind === "reserve" || kind === "release" ? "0" : `${h.delta >= 0 ? "+" : ""}${fmt(h.delta)}`;
  return (
    <div className="p-3 flex justify-between gap-3 text-sm border-t first:border-t-0">
      <div className="min-w-0">
        <div className="font-medium">{h.ingredient_name} <Badge variant="outline" className="ml-1 text-[10px]">{KIND_LABEL[kind]}</Badge></div>
        <div className="text-xs text-muted-foreground">{new Date(h.created_at).toLocaleString()} · {h.user ?? "system"}{h.branch_name ? ` · ${h.branch_name}` : ""}</div>
        {(h.note || (kind === "adjustment" && h.reason)) && <div className="text-xs mt-0.5"><span className="capitalize">{kind === "adjustment" ? h.reason : ""}</span>{h.note ? `${kind === "adjustment" ? " — " : ""}${h.note}` : ""}</div>}
      </div>
      <div className="text-right shrink-0">
        <div className={`font-semibold tabular-nums ${h.delta > 0 ? "text-primary" : h.delta < 0 ? "text-destructive" : "text-muted-foreground"}`}>{qtyLabel} {h.unit}</div>
        {h.on_hand_after !== undefined && <div className="text-xs text-muted-foreground tabular-nums">on hand {fmt(h.on_hand_after)}{h.reserved_after ? ` · held ${fmt(h.reserved_after)}` : ""}</div>}
      </div>
    </div>
  );
}

function LedgerList({ ingredientId }: { ingredientId?: string | number }) {
  const [kind, setKind] = useState<LedgerKind | "all">("all");
  const q = useInventoryHistory(ingredientId, kind === "all" ? undefined : kind);
  return (
    <div className="space-y-3">
      <Select value={kind} onValueChange={(v) => setKind(v as LedgerKind | "all")}>
        <SelectTrigger className="w-52" aria-label="Filter history"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All changes</SelectItem>
          {(Object.keys(KIND_LABEL) as LedgerKind[]).map((k) => <SelectItem key={k} value={k}>{KIND_LABEL[k]}</SelectItem>)}
        </SelectContent>
      </Select>
      <Card className="max-h-[60vh] overflow-y-auto">
        {q.isLoading ? <p className="p-6 text-center text-sm text-muted-foreground">Loading…</p>
          : q.data?.length ? q.data.map((h) => <LedgerRow key={h.id} h={h} />)
          : <p className="p-6 text-center text-sm text-muted-foreground">No entries yet.</p>}
      </Card>
    </div>
  );
}

function PurchaseList() {
  const q = useInventoryPurchases();
  const total = (q.data ?? []).reduce((s, p) => s + p.total_cost, 0);
  return (
    <Card className="overflow-x-auto">
      {q.data?.length ? (
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr><th className="p-3">Date</th><th className="p-3">Ingredient</th><th className="p-3 text-right">Qty</th><th className="p-3 text-right">Unit cost</th><th className="p-3 text-right">Total</th><th className="p-3">Supplier / invoice</th></tr>
          </thead>
          <tbody>
            {q.data.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3">{new Date(p.purchased_at).toLocaleDateString()}</td>
                <td className="p-3 font-medium">{p.ingredient_name}</td>
                <td className="p-3 text-right tabular-nums">{fmt(p.quantity)}</td>
                <td className="p-3 text-right tabular-nums">₹{p.unit_cost.toFixed(2)}</td>
                <td className="p-3 text-right tabular-nums font-semibold">₹{p.total_cost.toFixed(2)}</td>
                <td className="p-3 text-muted-foreground">{[p.supplier, p.invoice_no && `Inv ${p.invoice_no}`].filter(Boolean).join(" · ") || "—"}</td>
              </tr>
            ))}
            <tr className="border-t bg-muted/30"><td className="p-3 font-semibold" colSpan={4}>Total spent</td><td className="p-3 text-right font-bold">₹{total.toFixed(2)}</td><td /></tr>
          </tbody>
        </table>
      ) : <p className="p-6 text-center text-sm text-muted-foreground">{q.isLoading ? "Loading…" : "No purchases recorded at this branch yet."}</p>}
    </Card>
  );
}

function HeldList() {
  const q = useStockReservations();
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> Stock is held when an order is confirmed, used up when it's completed and returned if it's cancelled.</p>
      {q.data?.length ? q.data.map((r) => (
        <Card key={r.order_id} className="p-3 text-sm">
          <div className="flex justify-between"><span className="font-medium">Order {r.order_number ?? r.order_id}</span><Badge variant="secondary" className="capitalize">{r.order_status}</Badge></div>
          <ul className="mt-1 text-muted-foreground">{r.lines.map((l) => <li key={l.ingredient_id}>{l.ingredient_name} — {fmt(l.quantity)} {l.unit}</li>)}</ul>
        </Card>
      )) : <Card className="p-6 text-center text-sm text-muted-foreground">{q.isLoading ? "Loading…" : "Nothing is held right now."}</Card>}
    </div>
  );
}

function IngredientDialog({ ingredient, onClose }: { ingredient: Ingredient | null; onClose: () => void }) {
  const save = useSaveIngredient();
  const [f, setF] = useState({
    name: ingredient?.name ?? "", unit: ingredient?.unit ?? "kg", stock: "0",
    low_stock_threshold: String(ingredient?.low_stock_threshold ?? 1), unit_cost: String(ingredient?.unit_cost ?? ""), sku: ingredient?.sku ?? "",
  });
  const valid = f.name.trim() && f.unit.trim() && Number(f.low_stock_threshold) >= 0 && Number(f.stock) >= 0;
  const submit = async () => {
    const payload: Partial<Ingredient> = { name: f.name.trim(), unit: f.unit, low_stock_threshold: Number(f.low_stock_threshold), unit_cost: Number(f.unit_cost) || 0, sku: f.sku.trim() || undefined };
    if (!ingredient) payload.stock = Number(f.stock) || 0;
    try { await save.mutateAsync({ id: ingredient?.id, payload }); notify.success(ingredient ? "Ingredient updated" : "Ingredient added"); onClose(); }
    catch (e) { notify.error("Couldn't save", e as Error); }
  };
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{ingredient ? "Edit" : "Add"} ingredient</DialogTitle>
          {ingredient && <DialogDescription>To change the quantity, use Adjust or Record purchase so every change is logged.</DialogDescription>}
        </DialogHeader>
        <div className="space-y-3">
          <div><Label htmlFor="ing-name">Name</Label><Input id="ing-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="mt-1" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Unit</Label>
              <Select value={f.unit} onValueChange={(v) => setF({ ...f, unit: v })}>
                <SelectTrigger className="mt-1" aria-label="Unit"><SelectValue /></SelectTrigger>
                <SelectContent>{Array.from(new Set([...UNITS, f.unit])).map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
              </Select></div>
            <div><Label htmlFor="ing-cost">Cost per {f.unit} (₹)</Label><Input id="ing-cost" type="number" min={0} value={f.unit_cost} onChange={(e) => setF({ ...f, unit_cost: e.target.value })} className="mt-1" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {!ingredient && <div><Label htmlFor="ing-stock">Opening stock ({f.unit})</Label><Input id="ing-stock" type="number" min={0} value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value })} className="mt-1" /></div>}
            <div><Label htmlFor="ing-low">Warn when below ({f.unit})</Label><Input id="ing-low" type="number" min={0} value={f.low_stock_threshold} onChange={(e) => setF({ ...f, low_stock_threshold: e.target.value })} className="mt-1" /></div>
          </div>
          <div><Label htmlFor="ing-sku">Code / SKU (optional)</Label><Input id="ing-sku" value={f.sku} onChange={(e) => setF({ ...f, sku: e.target.value })} className="mt-1" /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button variant="hero" disabled={!valid || save.isPending} onClick={submit}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const REASONS: { v: StockAdjustReason; l: string; dir: "in" | "out" | "both" }[] = [
  { v: "restock", l: "Restock (no invoice)", dir: "in" },
  { v: "correction", l: "Stock count correction", dir: "both" },
  { v: "waste", l: "Waste / spoiled", dir: "out" },
  { v: "consumed", l: "Used outside orders", dir: "out" },
  { v: "other", l: "Other (add a note)", dir: "both" },
];

function AdjustDialog({ ingredient, onClose }: { ingredient: Ingredient; onClose: () => void }) {
  const [dir, setDir] = useState<"in" | "out">("out");
  const [qty, setQty] = useState("");
  const [reason, setReason] = useState<StockAdjustReason>("waste");
  const [note, setNote] = useState("");
  const mut = useAdjustStock();
  const amount = Number(qty);
  const delta = dir === "in" ? amount : -amount;
  const after = ingredient.stock + (amount > 0 ? delta : 0);
  const free = (ingredient.available ?? ingredient.stock);
  const tooMuch = dir === "out" && amount > free;
  const needsNote = reason === "other" && !note.trim();
  const reasons = REASONS.filter((r) => r.dir === "both" || r.dir === dir);
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Adjust stock — {ingredient.name}</DialogTitle>
          <DialogDescription>On hand {fmt(ingredient.stock)} {ingredient.unit}{ingredient.reserved ? ` · ${fmt(ingredient.reserved)} held for orders` : ""}</DialogDescription></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant={dir === "in" ? "default" : "outline"} onClick={() => { setDir("in"); setReason("restock"); }}><Plus className="h-4 w-4 mr-1" />Add</Button>
            <Button type="button" variant={dir === "out" ? "default" : "outline"} onClick={() => { setDir("out"); setReason("waste"); }}><Minus className="h-4 w-4 mr-1" />Remove</Button>
          </div>
          <div><Label htmlFor="adj-qty">Quantity ({ingredient.unit})</Label><Input id="adj-qty" type="number" min={0} step="any" value={qty} onChange={(e) => setQty(e.target.value)} className="mt-1" /></div>
          <div><Label>Reason</Label>
            <Select value={reason} onValueChange={(v) => setReason(v as StockAdjustReason)}>
              <SelectTrigger className="mt-1" aria-label="Reason"><SelectValue /></SelectTrigger>
              <SelectContent>{reasons.map((r) => <SelectItem key={r.v} value={r.v}>{r.l}</SelectItem>)}</SelectContent>
            </Select></div>
          <div><Label htmlFor="adj-note">Note {reason === "other" ? "" : "(optional)"}</Label><Input id="adj-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. spoiled in cold room" className="mt-1" /></div>
          {amount > 0 && !tooMuch && <p className="text-sm bg-muted/50 rounded p-2">After this: <span className="font-semibold">{fmt(after)} {ingredient.unit}</span> on hand</p>}
          {tooMuch && <p className="text-sm text-destructive flex items-center gap-1"><AlertTriangle className="h-4 w-4" /> Only {fmt(free)} {ingredient.unit} is free to remove; the rest is held for open orders.</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button variant="hero" disabled={!(amount > 0) || tooMuch || needsNote || mut.isPending} onClick={async () => {
            try { await mut.mutateAsync({ id: ingredient.id, delta, reason, note: note.trim() || undefined }); notify.success("Stock updated"); onClose(); }
            catch (e) { notify.error("Couldn't adjust stock", e as Error); }
          }}>Apply</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PurchaseDialog({ ingredient, onClose }: { ingredient: Ingredient; onClose: () => void }) {
  const [f, setF] = useState({ quantity: "", unit_cost: String(ingredient.unit_cost ?? ""), supplier: "", invoice_no: "", purchased_at: new Date().toISOString().slice(0, 10) });
  const mut = useRecordPurchase();
  const total = (Number(f.quantity) || 0) * (Number(f.unit_cost) || 0);
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Record purchase — {ingredient.name}</DialogTitle>
          <DialogDescription>Adds to stock at this branch and updates the cost per {ingredient.unit}.</DialogDescription></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label htmlFor="pur-qty">Quantity ({ingredient.unit})</Label><Input id="pur-qty" type="number" min={0} step="any" value={f.quantity} onChange={(e) => setF({ ...f, quantity: e.target.value })} className="mt-1" /></div>
            <div><Label htmlFor="pur-cost">Cost per {ingredient.unit} (₹)</Label><Input id="pur-cost" type="number" min={0} step="any" value={f.unit_cost} onChange={(e) => setF({ ...f, unit_cost: e.target.value })} className="mt-1" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label htmlFor="pur-sup">Supplier</Label><Input id="pur-sup" value={f.supplier} onChange={(e) => setF({ ...f, supplier: e.target.value })} className="mt-1" /></div>
            <div><Label htmlFor="pur-inv">Invoice no.</Label><Input id="pur-inv" value={f.invoice_no} onChange={(e) => setF({ ...f, invoice_no: e.target.value })} className="mt-1" /></div>
          </div>
          <div><Label htmlFor="pur-date">Purchased on</Label><Input id="pur-date" type="date" value={f.purchased_at} onChange={(e) => setF({ ...f, purchased_at: e.target.value })} className="mt-1" /></div>
          <div className="text-sm bg-muted/50 rounded p-2 flex justify-between"><span>Total</span><span className="font-semibold">₹{total.toFixed(2)}</span></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button variant="hero" disabled={!(Number(f.quantity) > 0) || f.unit_cost === "" || Number(f.unit_cost) < 0 || mut.isPending} onClick={async () => {
            try {
              await mut.mutateAsync({ id: ingredient.id, payload: { quantity: Number(f.quantity), unit_cost: Number(f.unit_cost), total_cost: total, supplier: f.supplier || undefined, invoice_no: f.invoice_no || undefined, purchased_at: f.purchased_at } });
              notify.success("Purchase recorded", "Stock updated.");
              onClose();
            } catch (e) { notify.error("Couldn't record purchase", e as Error); }
          }}>Save purchase</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
