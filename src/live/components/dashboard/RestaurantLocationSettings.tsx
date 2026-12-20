import { useEffect, useMemo, useState } from "react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@live/components/ui/select";
import { Loader2, Save, MapPin } from "lucide-react";
import { LocationPicker, type PickedLocation } from "@live/components/maps";
import { COUNTRY_BY_ISO, COUNTRY_CODES } from "@live/lib/countryCodes";
import {
  useRestaurantLocation, useSaveRestaurantLocation,
} from "@live/hooks/useDeliverySettings";
import { useWorkingHours, useSaveWorkingHours } from "@live/hooks/useWorkingHours";
import { WorkingHoursEditor } from "./WorkingHoursEditor";
import { DEFAULT_WORKING_HOURS, type WorkingHours } from "@live/lib/workingHours";
import { RestaurantOpenIndicator } from "@live/components/common/RestaurantOpenIndicator";
import { useToast } from "@live/hooks/use-toast";

const CUSTOM = "__custom__";

const RestaurantLocationSettings = () => {
  const { data, isLoading } = useRestaurantLocation();
  const save = useSaveRestaurantLocation();
  const { data: workingHours } = useWorkingHours();
  const saveHours = useSaveWorkingHours();
  const [hoursDraft, setHoursDraft] = useState<WorkingHours | null>(null);
  const { toast } = useToast();


  const [picked, setPicked] = useState<PickedLocation | null>(null);
  const [pincode, setPincode] = useState("");
  const [phoneCode, setPhoneCode] = useState<string>("IN"); // ISO or CUSTOM
  const [customCode, setCustomCode] = useState("");
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!data || initialized) return;
    if (data.latitude != null && data.longitude != null) {
      setPicked({
        latitude: data.latitude,
        longitude: data.longitude,
        address: data.address || "",
        city: data.city,
        state: data.state,
        country: data.country,
        pincode: data.pincode,
      });
    }
    setPincode(data.pincode || "");
    if (data.phone_country_code) {
      const iso = COUNTRY_CODES.find((c) => c.code === data.phone_country_code.replace(/^\+/, ""));
      if (iso) setPhoneCode(iso.iso);
      else {
        setPhoneCode(CUSTOM);
        setCustomCode(data.phone_country_code.replace(/^\+/, ""));
      }
    }
    setInitialized(true);
  }, [data, initialized]);

  useEffect(() => {
    if (picked?.pincode && !pincode) setPincode(picked.pincode);
  }, [picked?.pincode]); // eslint-disable-line react-hooks/exhaustive-deps

  const dialCode = useMemo(() => {
    if (phoneCode === CUSTOM) return customCode.replace(/[^\d]/g, "");
    return COUNTRY_BY_ISO[phoneCode.toLowerCase()]?.code ?? "";
  }, [phoneCode, customCode]);

  const handleSave = () => {
    if (!picked) {
      toast({ title: "Pick a location", description: "Please select the restaurant location on the map.", variant: "destructive" });
      return;
    }
    save.mutate(
      {
        latitude: picked.latitude,
        longitude: picked.longitude,
        address: picked.address,
        city: picked.city,
        state: picked.state,
        country: picked.country,
        pincode: pincode || picked.pincode,
        phone_country_code: dialCode ? `+${dialCode}` : undefined,
      },
      {
        onSuccess: () => toast({ title: "Location saved" }),
        onError: (e) => toast({ title: "Save failed", description: e.message, variant: "destructive" }),
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading mb-1">Restaurant Location</h1>
        <p className="text-sm text-muted-foreground">
          Pin your restaurant on the map. This powers delivery zones, nearby-restaurant discovery and customer distance checks.
        </p>
      </div>

      <RestaurantOpenIndicator hours={workingHours} />

      <Card className="p-6 shadow-card space-y-5">
        <LocationPicker value={picked} onChange={setPicked} height={360} allowManualCoords />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>City</Label>
            <Input aria-label="City" value={picked?.city ?? ""} disabled={!picked} placeholder={picked ? "" : "Pin the location first"} onChange={(e) => picked && setPicked({ ...picked, city: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label>State</Label>
            <Input aria-label="State" value={picked?.state ?? ""} disabled={!picked} placeholder={picked ? "" : "Pin the location first"} onChange={(e) => picked && setPicked({ ...picked, state: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label>Country</Label>
            <Input aria-label="Country" value={picked?.country ?? ""} disabled={!picked} placeholder={picked ? "" : "Pin the location first"} onChange={(e) => picked && setPicked({ ...picked, country: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label>Pincode</Label>
            <Input value={pincode} onChange={(e) => setPincode(e.target.value)} className="mt-1" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Phone Country Code</Label>
            <Select value={phoneCode} onValueChange={setPhoneCode}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                {COUNTRY_CODES.map((c) => (
                  <SelectItem key={c.iso} value={c.iso}>
                    {c.flag} {c.name} (+{c.code})
                  </SelectItem>
                ))}
                <SelectItem value={CUSTOM}>Custom…</SelectItem>
              </SelectContent>
            </Select>
            {phoneCode === CUSTOM && (
              <Input
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                placeholder="e.g. 358"
                className="mt-2"
              />
            )}
          </div>
          <div>
            <Label>Phone Number</Label>
            {/* The restaurant's phone is saved on the Restaurant page; this field only sets its country code. */}
            <p className="mt-2 text-sm text-muted-foreground">
              Diners will see +{dialCode || "—"} before the number you enter on the <a href="/dashboard?tab=restaurant" className="text-primary hover:underline">Restaurant</a> page.
            </p>
          </div>
        </div>

        <Button variant="hero" className="w-full" onClick={handleSave} disabled={save.isPending}>
          {save.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Save Location
        </Button>
      </Card>

      {picked && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <MapPin className="h-3 w-3" /> {picked.latitude.toFixed(5)}, {picked.longitude.toFixed(5)}
        </p>
      )}

      <WorkingHoursEditor
        value={hoursDraft ?? workingHours ?? DEFAULT_WORKING_HOURS}
        onChange={(v) => setHoursDraft(v)}
      />
      <Button
        variant="hero"
        className="w-full"
        onClick={() =>
          saveHours.mutate(hoursDraft ?? workingHours ?? DEFAULT_WORKING_HOURS, {
            onSuccess: () => toast({ title: "Working hours saved" }),
            onError: (e) => toast({ title: "Save failed", description: e.message, variant: "destructive" }),
          })
        }
        disabled={saveHours.isPending}
      >
        {saveHours.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
        Save Working Hours
      </Button>
    </div>
  );
};

export default RestaurantLocationSettings;
