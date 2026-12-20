import { useEffect, useMemo, useState } from "react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Switch } from "@live/components/ui/switch";
import { Slider } from "@live/components/ui/slider";
import { Loader2, Save, Bike, ShoppingBag, Utensils } from "lucide-react";
import { RestaurantMap } from "@live/components/maps";
import { PremiumGate } from "@live/components/common/PremiumGate";
import {
  useDeliveryZone, useRestaurantLocation, useSaveDeliveryZone,
} from "@live/hooks/useDeliverySettings";
import { useToast } from "@live/hooks/use-toast";

const DEFAULTS = {
  enable_delivery: false,
  enable_pickup: false,
  enable_dinein_payment: false,
  max_delivery_km: 5,
  free_delivery_km: 2,
  charge_per_extra_km: 10,
  minimum_delivery_order: 200,
  average_prep_minutes: 20,
};

const DeliveryZoneSettings = () => {
  const { data, isLoading } = useDeliveryZone();
  const { data: location } = useRestaurantLocation();
  const save = useSaveDeliveryZone();
  const { toast } = useToast();
  const [form, setForm] = useState(DEFAULTS);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!data || initialized) return;
    setForm({ ...DEFAULTS, ...data });
    setInitialized(true);
  }, [data, initialized]);

  const center = useMemo(() => {
    if (location?.latitude != null && location?.longitude != null) {
      return { latitude: location.latitude, longitude: location.longitude };
    }
    return { latitude: 20.5937, longitude: 78.9629 };
  }, [location]);

  const handleSave = () => {
    if (form.free_delivery_km > form.max_delivery_km) {
      toast({ title: "Invalid range", description: "Free delivery radius cannot exceed maximum radius.", variant: "destructive" });
      return;
    }
    save.mutate(form, {
      onSuccess: () => toast({ title: "Delivery settings saved" }),
      onError: (e) => toast({ title: "Save failed", description: e.message, variant: "destructive" }),
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold font-heading mb-1">Delivery & Pickup</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Configure order types, delivery radius and charges. Green circle = free zone. Orange circle = maximum delivery radius.
      </p>

      <PremiumGate
        feature="Delivery & Pickup"
        description="Delivery and pickup ordering are available on paid plans. Free plan supports 1 dine-in table QR."
      >
        <Card className="p-6 shadow-card space-y-6">
          {/* Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <ToggleRow
              icon={<Bike className="h-4 w-4" />}
              label="Enable Delivery"
              checked={form.enable_delivery}
              onChange={(v) => setForm({ ...form, enable_delivery: v })}
            />
            <ToggleRow
              icon={<ShoppingBag className="h-4 w-4" />}
              label="Enable Pickup"
              checked={form.enable_pickup}
              onChange={(v) => setForm({ ...form, enable_pickup: v })}
            />
            <ToggleRow
              icon={<Utensils className="h-4 w-4" />}
              label="Dine-in Online Payment"
              checked={form.enable_dinein_payment}
              onChange={(v) => setForm({ ...form, enable_dinein_payment: v })}
            />
          </div>

          {/* Radius sliders */}
          <div className="space-y-4">
            <SliderRow
              label="Maximum Delivery Radius"
              value={form.max_delivery_km}
              onChange={(v) => setForm({ ...form, max_delivery_km: v, free_delivery_km: Math.min(form.free_delivery_km, v) })}
              min={0} max={25} step={0.5}
              suffix="km"
              accent="orange"
            />
            <SliderRow
              label="Free Delivery Radius"
              value={form.free_delivery_km}
              onChange={(v) => setForm({ ...form, free_delivery_km: v })}
              min={0} max={form.max_delivery_km} step={0.5}
              suffix="km"
              accent="green"
            />
          </div>

          {/* Live preview */}
          <RestaurantMap
            center={center}
            zoom={13}
            markers={location?.latitude != null && location?.longitude != null
              ? [{ id: "r", latitude: location.latitude, longitude: location.longitude }]
              : []}
            circles={[
              { latitude: center.latitude, longitude: center.longitude, radiusKm: form.max_delivery_km, color: "#f97316" },
              { latitude: center.latitude, longitude: center.longitude, radiusKm: form.free_delivery_km, color: "#16a34a" },
            ]}
            height={280}
            followCenter
          />
          {(location?.latitude == null || location?.longitude == null) && (
            <p className="text-xs text-muted-foreground">
              Set your restaurant location first to see the delivery zone on the map.
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label>Charge per extra km</Label>
              <Input
                type="number" min={0}
                value={form.charge_per_extra_km}
                onChange={(e) => setForm({ ...form, charge_per_extra_km: Number(e.target.value) })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Minimum delivery order</Label>
              <Input
                type="number" min={0}
                value={form.minimum_delivery_order}
                onChange={(e) => setForm({ ...form, minimum_delivery_order: Number(e.target.value) })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Average prep time (min)</Label>
              <Input
                type="number" min={0}
                value={form.average_prep_minutes}
                onChange={(e) => setForm({ ...form, average_prep_minutes: Number(e.target.value) })}
                className="mt-1"
              />
            </div>
          </div>

          <Button variant="hero" className="w-full" onClick={handleSave} disabled={save.isPending}>
            {save.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Save Delivery Settings
          </Button>
        </Card>
      </PremiumGate>
    </div>
  );
};

function ToggleRow({ icon, label, checked, onChange }: {
  icon: React.ReactNode; label: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border p-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        {icon}{label}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function SliderRow({
  label, value, onChange, min, max, step, suffix, accent,
}: {
  label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; step: number; suffix: string;
  accent: "orange" | "green";
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <Label>{label}</Label>
        <span
          className={`text-sm font-semibold ${
            accent === "orange" ? "text-orange-600" : "text-green-600"
          }`}
        >
          {value.toFixed(1)} {suffix}
        </span>
      </div>
      <Slider
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        min={min} max={Math.max(max, min + step)} step={step}
      />
      <div className="flex justify-between text-xs text-muted-foreground mt-1">
        <span>{min}</span>
        <span>{max} {suffix}</span>
      </div>
    </div>
  );
}

export default DeliveryZoneSettings;
