import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "@live/components/maps/leafletSetup";
import type { OrderTracking } from "@live/lib/api/tracking";

interface Props { tracking: OrderTracking; height?: number; }
const validPoint = (lat: unknown, lng: unknown): lat is number =>
  typeof lat === "number" && Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
  typeof lng === "number" && Number.isFinite(lng) && lng >= -180 && lng <= 180 && !(lat === 0 && lng === 0);

/** Restaurant → partner → customer map. Invalid/missing coordinates are never plotted at 0,0. */
export function LiveTrackingMap({ tracking, height = 400 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const fallbackRef = useRef<L.TileLayer | null>(null);
  const [tileError, setTileError] = useState(false);
  const [hasPoints, setHasPoints] = useState(false);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = L.map(ref.current, { scrollWheelZoom: false }).setView([20.5937, 78.9629], 5);
    mapRef.current = map;
    const primary = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors", maxZoom: 19, crossOrigin: true,
    });
    let errors = 0;
    primary.on("tileerror", () => {
      errors += 1;
      if (errors >= 3 && !fallbackRef.current) {
        setTileError(true);
        fallbackRef.current = L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
          attribution: "&copy; OpenStreetMap contributors &copy; CARTO", maxZoom: 20, crossOrigin: true,
        }).addTo(map);
      }
    });
    primary.addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    const resize = () => map.invalidateSize();
    const timer = window.setTimeout(resize, 150);
    return () => { window.clearTimeout(timer); map.remove(); mapRef.current = null; layerRef.current = null; fallbackRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current, layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    const pts: [number, number][] = [];
    const addPoint = (lat: unknown, lng: unknown, name: string, emoji: string, color?: string) => {
      if (!validPoint(lat, lng)) return;
      const p: [number, number] = [lat, lng as number];
      if (color) L.circleMarker(p, { radius: 9, color, fillColor: color, fillOpacity: 0.9 }).bindPopup(`${emoji} ${name}`).addTo(layer);
      else L.marker(p).bindPopup(`${emoji} ${name}`).addTo(layer);
      pts.push(p);
    };
    if (tracking.restaurant) addPoint(tracking.restaurant.latitude, tracking.restaurant.longitude, tracking.restaurant.name, "🏪");
    if (tracking.partner) addPoint(tracking.partner.latitude, tracking.partner.longitude, tracking.partner.name, "🛵", "#ea580c");
    if (tracking.customer) addPoint(tracking.customer.latitude, tracking.customer.longitude, tracking.customer.name ?? "Customer", "📍");
    setHasPoints(pts.length > 0);
    if (pts.length >= 2) {
      L.polyline(pts, { color: "#ea580c", weight: 3, opacity: 0.8, dashArray: "6 6" }).addTo(layer);
      map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 16 });
    } else if (pts.length === 1) map.setView(pts[0], 15);
    else map.setView([20.5937, 78.9629], 5);
    window.setTimeout(() => map.invalidateSize(), 100);
  }, [tracking]);

  return <div className="relative w-full rounded-lg overflow-hidden border" style={{ height }}>
    <div ref={ref} style={{ height: "100%", width: "100%" }} />
    {!hasPoints && <div className="absolute bottom-3 left-3 z-[500] rounded bg-background/95 px-3 py-2 text-xs shadow">Location coordinates are not available yet.</div>}
    {tileError && <div className="absolute top-3 right-3 z-[500] rounded bg-background/95 px-2 py-1 text-[11px] shadow">Using alternate map tiles</div>}
  </div>;
}
