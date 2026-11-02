import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Store } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ServerPending } from "@/components/common/ServerPending";
import { EmptyState } from "@/components/common/EmptyState";
import { plannedApi, isNotAvailable, type PaymentIncentive } from "@/lib/api/planned";
import { normalizeError } from "@/api/client";
import { notify } from "@/lib/notify";

function State({ q, feature }: { q: { isLoading: boolean; error: unknown }; feature: string }) {
  if (q.isLoading) return <Loader2 className="h-5 w-5 animate-spin text-primary" />;
  if (isNotAvailable(q.error)) return <ServerPending feature={feature} endpoint={q.error.endpoint} />;
  if (q.error) return <Card className="p-4 text-sm text-destructive">{normalizeError(q.error).message}</Card>;
  return null;
}
const onErr = (e: unknown) => notify.error(isNotAvailable(e) ? e.message : normalizeError(e).message);

export function BranchesManager() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["branches"], retry: false, queryFn: plannedApi.branches });
  const [name, setName] = useState(""); const [city, setCity] = useState("");
  const add = useMutation({
    mutationFn: () => plannedApi.createBranch({ name: name.trim(), city: city.trim(), is_active: true }),
    onSuccess: () => { setName(""); setCity(""); qc.invalidateQueries({ queryKey: ["branches"] }); notify.success("Branch added"); },
    onError: onErr,
  });
  const toggle = useMutation({
    mutationFn: (b: { id: number; is_active: boolean }) => plannedApi.updateBranch(b.id, { is_active: b.is_active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["branches"] }), onError: onErr,
  });
  return (
    <div className="space-y-4">
      <div><h2 className="text-xl font-bold">Branches</h2>
        <p className="text-sm text-muted-foreground">All branches share one menu. Each branch can hide items or set its own price.</p></div>
      <State q={q} feature="Branches" />
      {q.data && (
        <>
          <Card className="p-4 grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <div><Label>Branch name</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" /></div>
            <div><Label>City</Label><Input value={city} onChange={(e) => setCity(e.target.value)} className="mt-1" /></div>
            <Button disabled={!name.trim() || add.isPending} onClick={() => add.mutate()}><Plus className="h-4 w-4 mr-1" />Add</Button>
          </Card>
          {q.data.length === 0 && <EmptyState title="No branches yet" />}
          {q.data.map((b) => (
            <Card key={b.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-2"><Store className="h-4 w-4 text-primary" />
                <span className="font-medium">{b.name}</span>{b.city && <span className="text-sm text-muted-foreground">· {b.city}</span>}
                {b.is_main && <Badge variant="secondary">Main</Badge>}</div>
              <Switch checked={b.is_active} onCheckedChange={(v) => toggle.mutate({ id: b.id, is_active: v })} aria-label="Active" />
            </Card>
          ))}
        </>
      )}
    </div>
  );
}

export function RecipesManager() {
  const q = useQuery({ queryKey: ["recipes"], retry: false, queryFn: plannedApi.recipes });
  return (
    <div className="space-y-4">
      <div><h2 className="text-xl font-bold">Recipes</h2>
        <p className="text-sm text-muted-foreground">Link each dish to its ingredients. Stock is held when an order is confirmed, used up when it's completed, and returned if it's cancelled.</p></div>
      <State q={q} feature="Recipes" />
      {q.data?.length === 0 && <EmptyState title="No recipes yet" />}
      {q.data?.map((r) => (
        <Card key={r.id} className="p-4">
          <p className="font-semibold">{r.food_item_name} <span className="text-xs text-muted-foreground">v{r.version}</span></p>
          <ul className="text-sm text-muted-foreground mt-1">
            {r.lines.map((l, i) => <li key={i}>{l.inventory_item_name ?? `Item ${l.inventory_item}`} — {l.quantity} {l.unit}</li>)}
          </ul>
        </Card>
      ))}
    </div>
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
