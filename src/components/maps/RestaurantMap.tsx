import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Circle, Polygon, useMap, useMapEvents } from "react-leaflet";
import "./leafletSetup";
import { cn } from "@/lib/utils";

/** Tile provider abstraction. Swap default to add satellite/dark mode later
 * without changing consumers. */
export type TileProvider = "osm" | "carto-light" | "carto-dark" | "esri-satellite";
const TILES: Record<TileProvider, { url: string; attribution: string }> = {
  "osm": {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>',
  },
  "carto-light": {
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png",
    attribution: '&copy; OpenStreetMap, &copy; CARTO',
  },
  "carto-dark": {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
    attribution: '&copy; OpenStreetMap, &copy; CARTO',
  },
  "esri-satellite": {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
  },
};

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  label?: string;
  draggable?: boolean;
  onDragEnd?: (lat: number, lng: number) => void;
}

export interface MapCircle {
  latitude: number;
  longitude: number;
  radiusKm: number;
  color: string;
  fillOpacity?: number;
}

interface Props {
  center: { latitude: number; longitude: number };
  zoom?: number;
  markers?: MapMarker[];
  circles?: MapCircle[];
  height?: number | string;
  className?: string;
  onClick?: (lat: number, lng: number) => void;
  /** If true, keep the map centered on `center` when it changes. */
  followCenter?: boolean;
}

function Recenter({ center, follow }: { center: Props["center"]; follow?: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (follow) map.setView([center.latitude, center.longitude], map.getZoom());
  }, [center.latitude, center.longitude, follow, map]);
  return null;
}

function ClickHandler({ onClick }: { onClick?: Props["onClick"] }) {
  useMapEvents({
    click(e) {
      onClick?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

/** Reusable Leaflet + OSM map. Swap tile provider or wire to Google later
 * without changing consuming components. */
export function RestaurantMap({
  center, zoom = 14, markers = [], circles = [], height = 320, className,
  onClick, followCenter,
}: Props) {
  return (
    <div className={cn("w-full rounded-lg overflow-hidden border", className)} style={{ height }}>
      <MapContainer
        center={[center.latitude, center.longitude]}
        zoom={zoom}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter center={center} follow={followCenter} />
        <ClickHandler onClick={onClick} />
        {circles.map((c, i) => (
          <Circle
            key={i}
            center={[c.latitude, c.longitude]}
            radius={c.radiusKm * 1000}
            pathOptions={{ color: c.color, fillColor: c.color, fillOpacity: c.fillOpacity ?? 0.12, weight: 2 }}
          />
        ))}
        {markers.map((m) => (
          <Marker
            key={m.id}
            position={[m.latitude, m.longitude]}
            draggable={m.draggable}
            eventHandlers={{
              dragend: (e) => {
                const ll = (e.target as L.Marker).getLatLng();
                m.onDragEnd?.(ll.lat, ll.lng);
              },
            }}
          />
        ))}
      </MapContainer>
    </div>
  );
}
