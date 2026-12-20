import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "@live/components/maps/leafletSetup";
import type { OrderTracking } from "@live/lib/api/tracking";

interface Props {
  tracking: OrderTracking;
  height?: number;
}

/** Restaurant → Partner → Customer map with route polyline. Uses Leaflet. */
export function LiveTrackingMap({ tracking, height = 400 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    mapRef.current = L.map(ref.current).setView([12.97, 77.59], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(mapRef.current);
    layerRef.current = L.layerGroup().addTo(mapRef.current);
    return () => { mapRef.current?.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current, layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    const pts: [number, number][] = [];

    if (tracking.restaurant) {
      const p: [number, number] = [tracking.restaurant.latitude, tracking.restaurant.longitude];
      L.marker(p).bindPopup(`🏪 ${tracking.restaurant.name}`).addTo(layer);
      pts.push(p);
    }
    if (tracking.partner?.latitude != null && tracking.partner.longitude != null) {
      const p: [number, number] = [tracking.partner.latitude, tracking.partner.longitude];
      L.circleMarker(p, { radius: 9, color: "#ea580c", fillColor: "#f97316", fillOpacity: 0.9 })
        .bindPopup(`🛵 ${tracking.partner.name}`).addTo(layer);
      pts.push(p);
    }
    if (tracking.customer?.latitude != null && tracking.customer.longitude != null) {
      const p: [number, number] = [tracking.customer.latitude, tracking.customer.longitude];
      L.marker(p).bindPopup(`📍 ${tracking.customer.name ?? "Customer"}`).addTo(layer);
      pts.push(p);
    }
    if (pts.length >= 2) {
      L.polyline(pts, { color: "#ea580c", weight: 3, opacity: 0.7, dashArray: "6 6" }).addTo(layer);
      map.fitBounds(L.latLngBounds(pts), { padding: [40, 40] });
    } else if (pts.length === 1) {
      map.setView(pts[0], 15);
    }
  }, [tracking]);

  return <div ref={ref} style={{ height }} className="w-full rounded-lg overflow-hidden border" />;
}
