import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Loader2, MapPin, Plus, Star, Trash2, Pencil } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Badge } from "@live/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@live/components/ui/dialog";
import { LocationPicker, type PickedLocation } from "@live/components/maps";
import { ServerPending } from "@live/components/common/ServerPending";
import { plannedApi, isNotAvailable, type CustomerAddress } from "@live/lib/api/planned";
import { normalizeError } from "@live/api/client";
import { notify } from "@live/lib/notify";

const schema = z.object({
  label: z.string().trim().min(1, "Label is required").max(40),
  recipient_name: z.string().trim().min(1, "Recipient name is required").max(150),
  phone: z.string().trim().regex(/^\+?[0-9\s-]{8,16}$/, "Enter a valid mobile number"),
  house: z.string().trim().min(1, "House / building is required").max(200),
  street: z.string().trim().max(200),
  area: z.string().trim().max(200),
  city: z.string().trim().min(1, "City is required").max(100),
  state: z.string().trim().max(100),
  postal_code: z.string().trim().max(12),
});
type Form = z.infer<typeof schema>;
export const addressText = (a: CustomerAddress) => a.full_address || [a.house, a.street, a.area, a.city, a.state, a.postal_code].filter(Boolean).join(", ");
const EMPTY: Form = { label: "Home", recipient_name: "", phone: "", house: "", street: "", area: "", city: "", state: "", postal_code: "" };

const num = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));
export const addressCoords = (a: CustomerAddress) => {
  const lat = num(a.latitude), lng = num(a.longitude);
  return lat !== null && lng !== null ? { latitude: lat, longitude: lng } : null;
};
const errMsg = (e: unknown) => (isNotAvailable(e) ? e.message : normalizeError(e).message);

export function AddressFormDialog({
  open, onClose, initial, onSaved, defaults,
}: {
  open: boolean; onClose: () => void; initial?: CustomerAddress | null;
  onSaved?: (a: CustomerAddress) => void; defaults?: Partial<Form>;
}) {
  const qc = useQueryClient();
  const [form, setForm] = useState<Form>(() => initial ? {
    label: initial.label, recipient_name: initial.recipient_name, phone: initial.phone, house: initial.house,
    street: initial.street ?? "", area: initial.area ?? "", city: initial.city, state: initial.state ?? "", postal_code: initial.postal_code ?? "",
  } : { ...EMPTY, ...defaults });
  const [loc, setLoc] = useState<PickedLocation | null>(() => {
    const c = initial ? addressCoords(initial) : null;
    return c ? { ...c, address: initial?.full_address ?? "" } : null;
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});

  const onPick = (p: PickedLocation) => {
    setLoc(p);
    setForm((f) => ({ ...f, city: f.city || p.city || "", state: f.state || p.state || "", postal_code: f.postal_code || p.pincode || "",
      area: f.area || p.address.split(",").slice(0, 2).join(",").trim().slice(0, 200) }));
  };

  const save = useMutation({
    mutationFn: async () => {
      const parsed = schema.safeParse(form);
      if (!parsed.success) {
        const e: typeof errors = {};
        parsed.error.issues.forEach((i) => { e[i.path[0] as keyof Form] = i.message; });
        setErrors(e);
        throw new Error("Please fix the highlighted fields.");
      }
      setErrors({});
      const body = { ...parsed.data, latitude: loc ? Number(loc.latitude.toFixed(7)) : null, longitude: loc ? Number(loc.longitude.toFixed(7)) : null };
      return initial ? plannedApi.updateAddress(initial.id, body) : plannedApi.createAddress(body);
    },
    onSuccess: (a) => { notify.success("Address saved"); qc.invalidateQueries({ queryKey: ["my-addresses"] }); onSaved?.(a); onClose(); },
    onError: (e) => notify.error(errMsg(e)),
  });

  const field = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <Label htmlFor={`addr-${k}`}>{label}</Label>
      <Input id={`addr-${k}`} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="mt-1" {...props} />
      {errors[k] && <p className="text-xs text-destructive mt-1">{errors[k]}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{initial ? "Edit address" : "Add a new address"}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-1">Pin the location</p>
            <p className="text-xs text-muted-foreground mb-2">Use your current location or search, then drag the pin to the exact spot.</p>
            <LocationPicker value={loc} onChange={onPick} height={260} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {field("label", "Label (Home, Work…)")}
            {field("recipient_name", "Recipient name")}
            {field("phone", "Mobile number", { inputMode: "tel", placeholder: "+91 98765 43210" })}
            {field("house", "House / building")}
            {field("street", "Street")}
            {field("area", "Area / locality")}
            {field("city", "City")}
            {field("state", "State")}
            {field("postal_code", "Postal code", { inputMode: "numeric" })}
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button disabled={save.isPending} onClick={() => save.mutate()}>
            {save.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Save address
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Manage (account page) or pick (checkout) the signed-in customer's saved addresses. */
export function SavedAddresses({
  selectable, selectedId, onSelect, defaults,
}: {
  selectable?: boolean; selectedId?: number | null; onSelect?: (a: CustomerAddress) => void; defaults?: Partial<Form>;
}) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["my-addresses"], retry: false, queryFn: plannedApi.addresses });
  const [editing, setEditing] = useState<CustomerAddress | null>(null);
  const [adding, setAdding] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ["my-addresses"] });
  const del = useMutation({ mutationFn: (id: number) => plannedApi.deleteAddress(id), onSuccess: () => { notify.success("Address deleted"); refresh(); }, onError: (e) => notify.error(errMsg(e)) });
  const def = useMutation({ mutationFn: (id: number) => plannedApi.setDefaultAddress(id), onSuccess: refresh, onError: (e) => notify.error(errMsg(e)) });

  if (q.isLoading) return <div className="py-6 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>;
  if (isNotAvailable(q.error)) return <ServerPending feature="Saved addresses" endpoint={q.error.endpoint} />;
  if (q.error) return <Card className="p-4 text-sm text-destructive">{normalizeError(q.error).message}</Card>;
  const list = q.data ?? [];

  return (
    <div className="space-y-3">
      {list.length === 0 && <Card className="p-4 text-sm text-muted-foreground">No saved addresses yet.</Card>}
      {list.map((a) => {
        const active = selectable && selectedId === a.id;
        return (
          <Card key={a.id}
            className={`p-4 flex items-start gap-3 ${selectable ? "cursor-pointer" : ""} ${active ? "border-primary ring-1 ring-primary" : ""}`}
            onClick={() => selectable && onSelect?.(a)}>
            <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold flex items-center gap-2">{a.label}{a.is_default && <Badge variant="secondary">Default</Badge>}</p>
              <p className="text-sm text-muted-foreground">{addressText(a)}</p>
              <p className="text-xs text-muted-foreground">{a.recipient_name} · {a.phone}</p>
              {!addressCoords(a) && <p className="text-xs text-destructive mt-1">No map pin — edit to add one before using it for delivery.</p>}
            </div>
            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
              {!a.is_default && <Button size="icon" variant="ghost" aria-label="Make default" onClick={() => def.mutate(a.id)}><Star className="h-4 w-4" /></Button>}
              <Button size="icon" variant="ghost" aria-label="Edit address" onClick={() => setEditing(a)}><Pencil className="h-4 w-4" /></Button>
              <Button size="icon" variant="ghost" aria-label="Delete address"
                onClick={() => { if (confirm(`Delete "${a.label}"?`)) del.mutate(a.id); }}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </Card>
        );
      })}
      <Button variant="outline" onClick={() => setAdding(true)}><Plus className="h-4 w-4 mr-1" />Add new address</Button>
      {adding && <AddressFormDialog open onClose={() => setAdding(false)} defaults={defaults} onSaved={(a) => selectable && onSelect?.(a)} />}
      {editing && <AddressFormDialog open initial={editing} onClose={() => setEditing(null)} onSaved={(a) => selectable && onSelect?.(a)} />}
    </div>
  );
}
