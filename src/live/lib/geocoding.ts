// Nominatim (OpenStreetMap) geocoding wrappers. Free, no API key. Rate-limited:
// respect a 1 req/sec ceiling — we debounce in the UI layer.
// Docs: https://nominatim.org/release-docs/latest/api/Overview/

const NOMINATIM = "https://nominatim.openstreetmap.org";

export interface GeocodeResult {
  latitude: number;
  longitude: number;
  displayName: string;
  address: {
    road?: string;
    suburb?: string;
    city?: string;
    town?: string;
    village?: string;
    state?: string;
    country?: string;
    country_code?: string;
    postcode?: string;
  };
}

export class GeocodeUnavailable extends Error {
  constructor() { super("Address search is busy right now. Try again in a moment, or tap the map to drop the pin."); this.name = "GeocodeUnavailable"; }
}

/** Throws GeocodeUnavailable on network errors / rate limits so the UI can say so instead of "No results". */
export async function searchAddress(query: string, signal?: AbortSignal): Promise<GeocodeResult[]> {
  if (!query.trim()) return [];
  const url = `${NOMINATIM}/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(query)}`;
  let res: Response;
  try { res = await fetch(url, { signal, headers: { Accept: "application/json" } }); }
  catch (e) { if ((e as Error).name === "AbortError") throw e; throw new GeocodeUnavailable(); }
  if (res.status === 429 || res.status >= 500) throw new GeocodeUnavailable();
  if (!res.ok) return [];
  const data = (await res.json()) as any[];
  return data.map((d) => ({
    latitude: parseFloat(d.lat),
    longitude: parseFloat(d.lon),
    displayName: d.display_name,
    address: d.address ?? {},
  }));
}

export async function reverseGeocode(
  lat: number,
  lng: number,
  signal?: AbortSignal
): Promise<GeocodeResult | null> {
  const url = `${NOMINATIM}/reverse?format=json&addressdetails=1&lat=${lat}&lon=${lng}`;
  let d: any;
  try {
    const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    d = await res.json();
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    return null; // offline / blocked — caller falls back to raw coordinates
  }
  if (!d || d.error) return null;
  return {
    latitude: parseFloat(d.lat),
    longitude: parseFloat(d.lon),
    displayName: d.display_name,
    address: d.address ?? {},
  };
}

export function pickCity(a: GeocodeResult["address"]) {
  return a.city || a.town || a.village || a.suburb || "";
}

/** Haversine distance in km. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
