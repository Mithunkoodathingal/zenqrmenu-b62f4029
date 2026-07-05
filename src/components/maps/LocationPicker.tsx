import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, MapPin, Search, LocateFixed, Maximize2, Minimize2, Satellite, Map as MapIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RestaurantMap, type MapCircle, type TileProvider } from "./RestaurantMap";
import { GeocodeResult, pickCity, reverseGeocode, searchAddress } from "@/lib/geocoding";
import { useCurrentLocation } from "@/hooks/useCurrentLocation";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export interface PickedLocation {
  latitude: number;
  longitude: number;
  address: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
}

interface Props {
  value: PickedLocation | null;
  onChange: (loc: PickedLocation) => void;
  circles?: MapCircle[];
  height?: number;
  fallbackCenter?: { latitude: number; longitude: number };
  /** Show manual latitude/longitude inputs (owner-side use). */
  allowManualCoords?: boolean;
}

const DEFAULT_CENTER = { latitude: 20.5937, longitude: 78.9629 }; // India

function toPicked(g: GeocodeResult): PickedLocation {
  return {
    latitude: g.latitude,
    longitude: g.longitude,
    address: g.displayName,
    city: pickCity(g.address),
    state: g.address.state,
    country: g.address.country,
    pincode: g.address.postcode,
  };
}

export function LocationPicker({ value, onChange, circles, height = 340, fallbackCenter, allowManualCoords }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [tile, setTile] = useState<TileProvider>("osm");
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const { request: getCurrent, loading: gettingGps } = useCurrentLocation();
  const abortRef = useRef<AbortController | null>(null);
  const { toast } = useToast();

  const center = value ?? fallbackCenter ?? DEFAULT_CENTER;

  useEffect(() => {
    if (!query.trim() || query.length < 3) {
      setResults([]);
      return;
    }
    const ctrl = new AbortController();
    abortRef.current?.abort();
    abortRef.current = ctrl;
    setSearching(true);
    const t = window.setTimeout(async () => {
      try {
        const r = await searchAddress(query, ctrl.signal);
        if (!ctrl.signal.aborted) setResults(r);
      } finally {
        if (!ctrl.signal.aborted) setSearching(false);
      }
    }, 400);
    return () => {
      window.clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  const applyLatLng = async (lat: number, lng: number) => {
    const g = await reverseGeocode(lat, lng);
    if (g) onChange(toPicked(g));
    else onChange({ latitude: lat, longitude: lng, address: `${lat.toFixed(5)}, ${lng.toFixed(5)}` });
  };

  const useCurrent = async () => {
    try {
      const c = await getCurrent();
      await applyLatLng(c.latitude, c.longitude);
    } catch (e) {
      toast({ title: "Location error", description: (e as Error).message, variant: "destructive" });
    }
  };

  const markers = useMemo(
    () =>
      value
        ? [{
            id: "picked",
            latitude: value.latitude,
            longitude: value.longitude,
            draggable: true,
            onDragEnd: (lat: number, lng: number) => applyLatLng(lat, lng),
          }]
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [value?.latitude, value?.longitude]
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search address, area or city"
            className="pl-9"
          />
          {(searching || results.length > 0) && query.length >= 3 && (
            <div className="absolute z-[1000] mt-1 w-full rounded-md border bg-popover shadow-lg max-h-64 overflow-auto">
              {searching && (
                <div className="p-3 text-sm text-muted-foreground flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Searching…
                </div>
              )}
              {!searching &&
                results.map((r, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      onChange(toPicked(r));
                      setQuery("");
                      setResults([]);
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-muted flex items-start gap-2"
                  >
                    <MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                    <span className="truncate">{r.displayName}</span>
                  </button>
                ))}
              {!searching && results.length === 0 && (
                <div className="p-3 text-sm text-muted-foreground">No results</div>
              )}
            </div>
          )}
        </div>
        <Button type="button" variant="outline" onClick={useCurrent} disabled={gettingGps}>
          {gettingGps ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <LocateFixed className="h-4 w-4 mr-2" />}
          Use Current Location
        </Button>
        <Button
          type="button" variant="outline" size="icon"
          title={tile === "esri-satellite" ? "Map view" : "Satellite view"}
          onClick={() => setTile(tile === "esri-satellite" ? "osm" : "esri-satellite")}
        >
          {tile === "esri-satellite" ? <MapIcon className="h-4 w-4" /> : <Satellite className="h-4 w-4" />}
        </Button>
        <Button
          type="button" variant="outline" size="icon"
          title={fullscreen ? "Exit fullscreen" : "Fullscreen map"}
          onClick={() => setFullscreen((v) => !v)}
        >
          {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </Button>
      </div>

      <div
        className={cn(
          fullscreen && "fixed inset-0 z-[9999] bg-background p-4 flex flex-col gap-3"
        )}
      >
        {fullscreen && (
          <Button
            type="button" variant="outline" className="self-end"
            onClick={() => setFullscreen(false)}
          >
            <Minimize2 className="h-4 w-4 mr-1" /> Close
          </Button>
        )}
        <RestaurantMap
          center={center}
          zoom={value ? 15 : 5}
          markers={markers}
          circles={circles}
          height={fullscreen ? "100%" : height}
          onClick={(lat, lng) => applyLatLng(lat, lng)}
          followCenter={!!value}
          tileProvider={tile}
          className={fullscreen ? "flex-1" : undefined}
        />
      </div>

      {allowManualCoords && (
        <div className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_auto] gap-2">
          <Input
            placeholder="Latitude"
            value={manualLat}
            onChange={(e) => setManualLat(e.target.value)}
            inputMode="decimal"
          />
          <Input
            placeholder="Longitude"
            value={manualLng}
            onChange={(e) => setManualLng(e.target.value)}
            inputMode="decimal"
          />
          <Button
            type="button" variant="outline"
            onClick={() => {
              const lat = parseFloat(manualLat), lng = parseFloat(manualLng);
              if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
                toast({ title: "Invalid coordinates", variant: "destructive" });
                return;
              }
              applyLatLng(lat, lng);
              setManualLat(""); setManualLng("");
            }}
          >
            Apply
          </Button>
        </div>
      )}

      {value && (
        <div className="text-xs text-muted-foreground flex items-start gap-2">
          <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" />
          <span className="truncate">{value.address}</span>
        </div>
      )}
    </div>
  );
}
