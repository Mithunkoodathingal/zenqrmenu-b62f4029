import { useEffect, useState } from "react";
import { Home, Briefcase, MapPin, Plus, Trash2, Check } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { Card } from "@live/components/ui/card";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@live/components/ui/select";
import { LocationPicker, type PickedLocation } from "@live/components/maps";
import { cn } from "@live/lib/utils";

export type SavedAddressType = "home" | "work" | "other";

export interface SavedAddress extends PickedLocation {
  id: string;
  label: SavedAddressType;
  customLabel?: string;
  landmark?: string;
  flatOrHouse?: string;
}

const STORAGE_KEY = "zen_saved_addresses";
const ADDR_TYPES: { value: SavedAddressType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "home", label: "Home", icon: Home },
  { value: "work", label: "Work", icon: Briefcase },
  { value: "other", label: "Other", icon: MapPin },
];

function readSaved(): SavedAddress[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}
function writeSaved(addrs: SavedAddress[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(addrs));
}

interface Props {
  value: SavedAddress | null;
  onChange: (addr: SavedAddress) => void;
  restaurantCenter?: { latitude: number; longitude: number };
  /** Additional map overlay (e.g. delivery radius circles). */
  circles?: { latitude: number; longitude: number; radiusKm: number; color: string }[];
}

/** Reusable delivery-address picker: saved addresses + map picker + save flow.
 * Used by Delivery QR checkout in Phase 3. */
export function CustomerDeliveryPicker({ value, onChange, restaurantCenter, circles }: Props) {
  const [saved, setSaved] = useState<SavedAddress[]>([]);
  const [mode, setMode] = useState<"list" | "new">("list");
  const [picked, setPicked] = useState<PickedLocation | null>(null);
  const [type, setType] = useState<SavedAddressType>("home");
  const [customLabel, setCustomLabel] = useState("");
  const [landmark, setLandmark] = useState("");
  const [flat, setFlat] = useState("");

  useEffect(() => {
    const s = readSaved();
    setSaved(s);
    if (!value && s.length === 0) setMode("new");
  }, []); // eslint-disable-line

  const saveAndSelect = () => {
    if (!picked) return;
    const newAddr: SavedAddress = {
      ...picked, id: crypto.randomUUID(),
      label: type, customLabel: type === "other" ? customLabel : undefined,
      landmark, flatOrHouse: flat,
    };
    const next = [newAddr, ...saved].slice(0, 10);
    setSaved(next); writeSaved(next);
    onChange(newAddr);
    setMode("list"); setPicked(null); setLandmark(""); setFlat(""); setCustomLabel("");
  };

  const remove = (id: string) => {
    const next = saved.filter((a) => a.id !== id);
    setSaved(next); writeSaved(next);
  };

  if (mode === "new") {
    return (
      <div className="space-y-4">
        <LocationPicker
          value={picked}
          onChange={setPicked}
          fallbackCenter={restaurantCenter}
          circles={circles}
          height={300}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <Label>Save as</Label>
            <Select value={type} onValueChange={(v) => setType(v as SavedAddressType)}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {ADDR_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {type === "other" && (
            <div>
              <Label>Label</Label>
              <Input value={customLabel} onChange={(e) => setCustomLabel(e.target.value)} placeholder="e.g. Gym" className="mt-1" />
            </div>
          )}
          <div>
            <Label>Flat / House no.</Label>
            <Input value={flat} onChange={(e) => setFlat(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label>Landmark</Label>
            <Input value={landmark} onChange={(e) => setLandmark(e.target.value)} className="mt-1" />
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="hero" onClick={saveAndSelect} disabled={!picked}>
            <Check className="h-4 w-4 mr-1" /> Save & Use
          </Button>
          {saved.length > 0 && (
            <Button variant="ghost" onClick={() => { setMode("list"); setPicked(null); }}>Cancel</Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {saved.length === 0 && (
        <p className="text-sm text-muted-foreground">No saved addresses yet.</p>
      )}
      {saved.map((a) => {
        const meta = ADDR_TYPES.find((t) => t.value === a.label);
        const Icon = meta?.icon ?? MapPin;
        const active = value?.id === a.id;
        return (
          <Card
            key={a.id}
            onClick={() => onChange(a)}
            className={cn(
              "p-3 cursor-pointer transition-all border-2",
              active ? "border-primary bg-primary/5" : "border-transparent hover:border-muted"
            )}
          >
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm capitalize">{a.customLabel || a.label}</span>
                  {active && <Check className="h-3.5 w-3.5 text-primary" />}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {[a.flatOrHouse, a.address].filter(Boolean).join(", ")}
                </div>
                {a.landmark && (
                  <div className="text-xs text-muted-foreground">Landmark: {a.landmark}</div>
                )}
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); remove(a.id); }}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </Card>
        );
      })}
      <Button variant="outline" className="w-full" onClick={() => setMode("new")}>
        <Plus className="h-4 w-4 mr-1" /> Add new address
      </Button>
    </div>
  );
}
