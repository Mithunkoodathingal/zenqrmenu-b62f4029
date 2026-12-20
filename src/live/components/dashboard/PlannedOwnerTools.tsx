import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Store, Trash2, Star, BookOpen, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Badge } from "@live/components/ui/badge";
import { Switch } from "@live/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { ServerPending } from "@live/components/common/ServerPending";
import { EmptyState } from "@live/components/common/EmptyState";
import { plannedApi, isNotAvailable, type PaymentIncentive, type BranchRow, type RecipeLine } from "@live/lib/api/planned";
import { normalizeError } from "@live/api/client";
import { notify } from "@live/lib/notify";
import { useCategories, useMenuItems } from "@live/hooks/useMenuData";
import { useIngredients } from "@live/hooks/useInventory";
import { useBranches, BRANCH_LIST_KEY } from "@live/context/BranchContext";
import { priceDisplay } from "@live/lib/pricing";

function State({ q, feature }: { q: { isLoading: boolean; error: unknown }; feature: string }) {
  if (q.isLoading) return <Loader2 className="h-5 w-5 animate-spin text-primary" />;
  if (isNotAvailable(q.error)) return <ServerPending feature={feature} endpoint={q.error.endpoint} />;
  if (q.error) return <Card className="p-4 text-sm text-destructive">{normalizeError(q.error).message}</Card>;
  return null;
}
const onErr = (e: unknown) => notify.error(isNotAvailable(e) ? e.message : normalizeError(e).message);

// ─── Branches ───────────────────────────────────────────────────────────────
export function BranchesManager() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["branches"], retry: false, queryFn: plannedApi.branches });
  const [f, setF] = useState({ name: "", city: "", address: "", phone: "" });
  const [openId, setOpenId] = useState<number | null>(null);
  const refresh = () => { qc.invalidateQueries({ queryKey: ["branches"] }); qc.invalidateQueries({ queryKey: BRANCH_LIST_KEY }); };
  const add = useMutation({
    mutationFn: () => plannedApi.createBranch({ name: f.name.trim(), city: f.city.trim(), address: f.address.trim(), phone: f.phone.trim(), is_active: true }),
    onSuccess: (b) => { setF({ name: "", city: "", address: "", phone: "" }); refresh(); notify.success("Branch added", `${b.name} starts with zero stock — record purchases for it under Inventory.`); },
    onError: onErr,
  });
  const update = useMutation({
    mutationFn: (b: { id: number } & Partial<BranchRow>) => plannedApi.updateBranch(b.id, b),
    onSuccess: refresh, onError: onErr,
  });
  const remove = useMutation({ mutationFn: (id: number) => plannedApi.deleteBranch(id), onSuccess: () => { refresh(); notify.success("Branch removed"); }, onError: onErr });
  return (
    <div className="space-y-4">
      <div><h2 className="text-2xl font-bold font-heading">Branches</h2>
        <p className="text-sm text-muted-foreground">All branches share one menu. Each branch keeps its own stock and can hide dishes or set its own price.</p></div>
      <State q={q} feature="Branches" />
      {q.data && (
        <>
          <Card className="p-4 space-y-3">
            <p className="font-semibold">Add a branch</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><Label htmlFor="br-name">Branch name *</Label><Input id="br-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="mt-1" placeholder="e.g. Beach Road" /></div>
              <div><Label htmlFor="br-city">City</Label><Input id="br-city" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} className="mt-1" /></div>
              <div><Label htmlFor="br-addr">Address</Label><Input id="br-addr" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} className="mt-1" /></div>
              <div><Label htmlFor="br-phone">Phone</Label><Input id="br-phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className="mt-1" /></div>
            </div>
            <Button disabled={!f.name.trim() || add.isPending} onClick={() => add.mutate()}>{add.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Plus className="h-4 w-4 mr-1" />}Add branch</Button>
          </Card>
          {q.data.length === 0 && <EmptyState title="No branches yet" />}
          {q.data.map((b) => (
            <Card key={b.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  <Store className="h-4 w-4 text-primary shrink-0" />
                  <span className="font-semibold">{b.name}</span>
                  {b.city && <span className="text-sm text-muted-foreground">· {b.city}</span>}
                  {b.is_main && <Badge variant="secondary">Main</Badge>}
                  {!b.is_active && <Badge variant="outline">Paused</Badge>}
                  {b.payment && <Badge variant="outline" className="font-normal">Payments: {b.payment.source === "branch" ? "own account" : "parent account"}</Badge>}
                </div>
                <div className="flex items-center gap-2">
                  {!b.is_main && <Button size="sm" variant="ghost" onClick={() => update.mutate({ id: b.id, is_main: true })}><Star className="h-3.5 w-3.5 mr-1" />Make main</Button>}
                  <label className="flex items-center gap-2 text-sm"><Switch checked={b.is_active} disabled={b.is_main} onCheckedChange={(v) => update.mutate({ id: b.id, is_active: v })} aria-label={`${b.name} active`} />Open</label>
                  {!b.is_main && <Button size="sm" variant="ghost" aria-label={`Delete ${b.name}`} onClick={() => confirm(`Delete ${b.name}?`) && remove.mutate(b.id)}><Trash2 className="h-3.5 w-3.5" /></Button>}
                  <Button size="sm" variant="outline" onClick={() => setOpenId(openId === b.id ? null : b.id)}>
                    Menu at branch {openId === b.id ? <ChevronUp className="h-3.5 w-3.5 ml-1" /> : <ChevronDown className="h-3.5 w-3.5 ml-1" />}
                  </Button>
                </div>
              </div>
              {(b.address || b.phone) && <p className="text-sm text-muted-foreground">{[b.address, b.phone].filter(Boolean).join(" · ")}</p>}
              {openId === b.id && <BranchMenu branch={b} />}
            </Card>
          ))}
        </>
      )}
    </div>
  );
}

function BranchMenu({ branch }: { branch: BranchRow }) {
  const qc = useQueryClient();
  const items = useMenuItems(); const cats = useCategories();
  const ov = useQuery({ queryKey: ["branch-overrides", branch.id], queryFn: () => plannedApi.branchOverrides(branch.id) });
  const cov = useQuery({ queryKey: ["branch-cat-overrides", branch.id], queryFn: () => plannedApi.branchCategoryOverrides(branch.id) });
  const [prices, setPrices] = useState<Record<number, string>>({});
  const done = () => { qc.invalidateQueries({ queryKey: ["branch-overrides", branch.id] }); qc.invalidateQueries({ queryKey: ["branch-cat-overrides", branch.id] }); qc.invalidateQueries({ queryKey: ["publicMenu"] }); };
  const saveItem = useMutation({ mutationFn: (o: { food_item: number; is_available: boolean | null; price: number | null }) => plannedApi.saveBranchOverride(branch.id, o), onSuccess: () => { done(); notify.success("Saved for this branch"); }, onError: onErr });
  const saveCat = useMutation({ mutationFn: (o: { category: number; is_available: boolean }) => plannedApi.saveBranchCategoryOverride(branch.id, o), onSuccess: done, onError: onErr });
  if (items.isLoading || ov.isLoading) return <Loader2 className="h-4 w-4 animate-spin text-primary" />;
  return (
    <div className="border-t pt-3 space-y-4">
      {(cats.data ?? []).map((c) => {
        const hidden = (cov.data ?? []).some((x) => x.category === c.id && !x.is_available);
        return (
          <div key={c.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">{c.name}</p>
              <label className="flex items-center gap-2 text-xs text-muted-foreground"><Switch checked={!hidden} onCheckedChange={(v) => saveCat.mutate({ category: c.id, is_available: v })} aria-label={`Show ${c.name} at ${branch.name}`} />Show category</label>
            </div>
            {!hidden && (items.data ?? []).filter((i) => i.category === c.id).map((i) => {
              const o = (ov.data ?? []).find((x) => x.food_item === i.id);
              const served = o?.is_available !== false;
              const draft = prices[i.id] ?? (o?.price != null ? String(o.price) : "");
              const d = priceDisplay(i);
              return (
                <div key={i.id} className="flex items-center gap-3 flex-wrap text-sm pl-2">
                  <Switch checked={served} onCheckedChange={(v) => saveItem.mutate({ food_item: i.id, is_available: v ? null : false, price: o?.price ?? null })} aria-label={`Serve ${i.name} at ${branch.name}`} />
                  <span className={`flex-1 min-w-[140px] ${served ? "" : "text-muted-foreground line-through"}`}>{i.name}</span>
                  <span className="text-xs text-muted-foreground">Menu ₹{d.now}</span>
                  <Input className="w-28 h-8" type="number" min={1} placeholder="Branch ₹" value={draft} aria-label={`Branch price for ${i.name}`}
                    onChange={(e) => setPrices({ ...prices, [i.id]: e.target.value })} />
                  <Button size="sm" variant="outline" disabled={draft === (o?.price != null ? String(o.price) : "")}
                    onClick={() => saveItem.mutate({ food_item: i.id, is_available: served ? null : false, price: draft ? Number(draft) : null })}>Save</Button>
                </div>
              );
            })}
          </div>
        );
      })}
      <p className="text-xs text-muted-foreground">Leave branch price empty to use the menu price. Dishes also switch off automatically when this branch runs out of a recipe ingredient.</p>
    </div>
  );
}

// ─── Recipes ────────────────────────────────────────────────────────────────
export function RecipesManager() {
  const qc = useQueryClient();
  const { activeBranch } = useBranches();
  const branchId = activeBranch?.id;
  const q = useQuery({ queryKey: ["recipes", branchId], retry: false, queryFn: () => plannedApi.recipesForBranch(branchId) });
  const items = useMenuItems();
  const ingredients = useIngredients();
  const [editing, setEditing] = useState<number | null>(null);
  const del = useMutation({ mutationFn: (id: number) => plannedApi.deleteRecipe(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ["recipes"] }); qc.invalidateQueries({ queryKey: ["inventory"] }); notify.success("Recipe removed"); }, onError: onErr });
  const withRecipe = new Set((q.data ?? []).map((r) => r.food_item));
  const without = (items.data ?? []).filter((i) => !withRecipe.has(i.id));
  return (
    <div className="space-y-4">
      <div><h2 className="text-2xl font-bold font-heading">Recipes</h2>
        <p className="text-sm text-muted-foreground">Link each dish to its ingredients. Stock is held when an order is confirmed, used up when it's completed, and returned if it's cancelled. Portions shown are for {activeBranch?.name ?? "your restaurant"}.</p></div>
      <State q={q} feature="Recipes" />
      {q.data && (
        <>
          {!ingredients.data?.length && <Card className="p-4 text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-primary" /> Add ingredients under Inventory first — recipes are built from them.</Card>}
          {editing !== null && <RecipeEditor foodItemId={editing} onClose={() => setEditing(null)} />}
          <div className="grid gap-3 md:grid-cols-2">
            {q.data.map((r) => (
              <Card key={r.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div><p className="font-semibold">{r.food_item_name}</p>
                    <p className="text-xs text-muted-foreground">Version {r.version}{r.cost_per_portion !== undefined ? ` · ingredient cost ₹${r.cost_per_portion.toFixed(2)}/portion` : ""}</p></div>
                  {r.portions_available != null && <Badge variant={r.portions_available < 1 ? "destructive" : r.portions_available < 10 ? "outline" : "secondary"}>{r.portions_available < 1 ? "Out of stock" : `${r.portions_available} portions left`}</Badge>}
                </div>
                <ul className="text-sm text-muted-foreground">{r.lines.map((l, i) => <li key={i}>{l.inventory_item_name ?? `Item ${l.inventory_item}`} — {l.quantity} {l.unit}</li>)}</ul>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditing(r.food_item)}>Edit</Button>
                  <Button size="sm" variant="ghost" onClick={() => confirm(`Remove the recipe for ${r.food_item_name}? Its stock won't be tracked any more.`) && del.mutate(r.food_item)}>Remove</Button>
                </div>
              </Card>
            ))}
          </div>
          {without.length > 0 && (
            <Card className="p-4 space-y-2">
              <p className="font-semibold flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" />Dishes without a recipe</p>
              <p className="text-xs text-muted-foreground">These don't use stock yet.</p>
              <div className="flex flex-wrap gap-2">{without.map((i) => <Button key={i.id} size="sm" variant="outline" onClick={() => setEditing(i.id)}><Plus className="h-3 w-3 mr-1" />{i.name}</Button>)}</div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function RecipeEditor({ foodItemId, onClose }: { foodItemId: number; onClose: () => void }) {
  const qc = useQueryClient();
  const items = useMenuItems();
  const ingredients = useIngredients();
  const recipes = useQuery({ queryKey: ["recipes", "edit"], queryFn: () => plannedApi.recipes() });
  const existing = recipes.data?.find((r) => r.food_item === foodItemId);
  const [lines, setLines] = useState<RecipeLine[] | null>(null);
  useEffect(() => { if (recipes.data && lines === null) setLines(existing?.lines.map((l) => ({ inventory_item: l.inventory_item, quantity: l.quantity, unit: l.unit })) ?? [{ inventory_item: 0, quantity: 0, unit: "" }]); }, [recipes.data, existing, lines]);
  const ing = ingredients.data ?? [];
  const cost = useMemo(() => (lines ?? []).reduce((s, l) => s + l.quantity * (Number(ing.find((i) => Number(i.id) === l.inventory_item)?.unit_cost) || 0), 0), [lines, ing]);
  const save = useMutation({
    mutationFn: () => plannedApi.saveRecipe(foodItemId, (lines ?? []).filter((l) => l.inventory_item)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["recipes"] }); qc.invalidateQueries({ queryKey: ["inventory"] }); qc.invalidateQueries({ queryKey: ["publicMenu"] }); notify.success("Recipe saved"); onClose(); },
    onError: onErr,
  });
  const name = items.data?.find((i) => i.id === foodItemId)?.name ?? "Dish";
  const set = (idx: number, patch: Partial<RecipeLine>) => setLines((ls) => (ls ?? []).map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  if (!lines) return <Loader2 className="h-4 w-4 animate-spin" />;
  const valid = lines.length > 0 && lines.every((l) => l.inventory_item && l.quantity > 0) && new Set(lines.map((l) => l.inventory_item)).size === lines.length;
  return (
    <Card className="p-4 space-y-3 border-primary/40">
      <p className="font-semibold">{existing ? "Edit" : "New"} recipe — {name}</p>
      <p className="text-xs text-muted-foreground">Quantities are for one portion.</p>
      {lines.map((l, idx) => {
        const unit = ing.find((i) => Number(i.id) === l.inventory_item)?.unit ?? "";
        return (
          <div key={idx} className="flex gap-2 items-center flex-wrap">
            <Select value={l.inventory_item ? String(l.inventory_item) : ""} onValueChange={(v) => set(idx, { inventory_item: Number(v), unit: ing.find((i) => String(i.id) === v)?.unit ?? "" })}>
              <SelectTrigger className="w-56" aria-label={`Ingredient ${idx + 1}`}><SelectValue placeholder="Pick ingredient" /></SelectTrigger>
              <SelectContent>{ing.map((i) => <SelectItem key={i.id} value={String(i.id)} disabled={lines.some((x, j) => j !== idx && x.inventory_item === Number(i.id))}>{i.name}</SelectItem>)}</SelectContent>
            </Select>
            <Input className="w-28" type="number" min={0} step="any" value={l.quantity || ""} placeholder="Qty" aria-label={`Quantity ${idx + 1}`} onChange={(e) => set(idx, { quantity: Number(e.target.value) })} />
            <span className="text-sm text-muted-foreground w-10">{unit}</span>
            <Button size="sm" variant="ghost" aria-label="Remove line" onClick={() => setLines(lines.filter((_, i) => i !== idx))}><Trash2 className="h-3.5 w-3.5" /></Button>
          </div>
        );
      })}
      <Button size="sm" variant="outline" onClick={() => setLines([...lines, { inventory_item: 0, quantity: 0, unit: "" }])}><Plus className="h-3 w-3 mr-1" />Add ingredient</Button>
      <p className="text-sm">Ingredient cost per portion: <span className="font-semibold">₹{cost.toFixed(2)}</span></p>
      <div className="flex gap-2">
        <Button disabled={!valid || save.isPending} onClick={() => save.mutate()}>{save.isPending && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}Save recipe</Button>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
      </div>
    </Card>
  );
}

const ORDER_TYPES = [{ v: "dine_in", l: "Dine-in" }, { v: "pickup", l: "Pick-up" }, { v: "delivery", l: "Delivery" }];

export function PaymentIncentiveSettings() {
  const q = useQuery({ queryKey: ["pay-incentive"], retry: false, queryFn: plannedApi.paymentIncentive });
  const [f, setF] = useState<PaymentIncentive | null>(null);
  useEffect(() => { if (q.data) setF(q.data); }, [q.data]);
  const save = useMutation({ mutationFn: () => plannedApi.savePaymentIncentive(f!), onSuccess: () => notify.success("Incentive saved"), onError: onErr });
  return (
    <Card className="p-5 space-y-4">
      <div><h3 className="font-semibold">Online payment incentive</h3>
        <p className="text-sm text-muted-foreground">Give customers a small discount for paying online instead of cash.</p></div>
      <State q={q} feature="Online payment incentive" />
      {f && (
        <div className="space-y-3">
          <div className="flex items-center gap-2"><Switch checked={f.enabled} onCheckedChange={(v) => setF({ ...f, enabled: v })} /><Label>Enabled</Label></div>
          <div className="grid sm:grid-cols-4 gap-3">
            <div><Label>Type</Label>
              <Select value={f.type} onValueChange={(v) => setF({ ...f, type: v as PaymentIncentive["type"] })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="percent">Percent</SelectItem><SelectItem value="fixed">Fixed ₹</SelectItem></SelectContent>
              </Select></div>
            <div><Label>Value</Label><Input type="number" min={0} value={f.value} onChange={(e) => setF({ ...f, value: Number(e.target.value) })} className="mt-1" /></div>
            <div><Label>Max discount ₹</Label><Input type="number" min={0} value={f.max_discount ?? ""} onChange={(e) => setF({ ...f, max_discount: e.target.value ? Number(e.target.value) : null })} className="mt-1" /></div>
            <div><Label>Min order ₹</Label><Input type="number" min={0} value={f.min_order ?? ""} onChange={(e) => setF({ ...f, min_order: e.target.value ? Number(e.target.value) : null })} className="mt-1" /></div>
          </div>
          <div className="flex gap-4 flex-wrap">
            {ORDER_TYPES.map((t) => (
              <label key={t.v} className="flex items-center gap-2 text-sm">
                <Switch checked={f.order_types.includes(t.v)} onCheckedChange={(v) => setF({ ...f, order_types: v ? [...f.order_types, t.v] : f.order_types.filter((x) => x !== t.v) })} />{t.l}
              </label>
            ))}
          </div>
          <Button disabled={save.isPending} onClick={() => save.mutate()}>{save.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Save</Button>
        </div>
      )}
    </Card>
  );
}
