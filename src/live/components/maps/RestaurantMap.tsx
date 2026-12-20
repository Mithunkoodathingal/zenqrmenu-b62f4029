import { useEffect, type ReactNode } from "react";
import { MapContainer, TileLayer, Marker, Circle, Polygon, Popup, useMap, useMapEvents } from "react-leaflet";
import "./leafletSetup";
import { cn } from "@live/lib/utils";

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
  popup?: ReactNode;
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

export interface MapPolygon {
  points: Array<[number, number]>; // [lat, lng]
  color: string;
  fillOpacity?: number;
}

interface Props {
  center: { latitude: number; longitude: number };
  zoom?: number;
  markers?: MapMarker[];
  circles?: MapCircle[];
  polygons?: MapPolygon[];
  height?: number | string;
  className?: string;
  onClick?: (lat: number, lng: number) => void;
  /** If true, keep the map centered on `center` when it changes. */
  followCenter?: boolean;
  tileProvider?: TileProvider;
}

function Recenter({ center, follow, zoom }: { center: Props["center"]; follow?: boolean; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    // Zoom in to at least the requested level (e.g. after a location loads), but keep a closer user zoom.
    if (follow) map.setView([center.latitude, center.longitude], Math.max(map.getZoom(), zoom));
  }, [center.latitude, center.longitude, follow, zoom, map]);
  return null;
}

/** Leaflet measures once; re-measure when the box resizes (e.g. inside a dialog that animates open). */
function AutoResize() {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);
    const t = setTimeout(() => map.invalidateSize(), 250);
    return () => { ro.disconnect(); clearTimeout(t); };
  }, [map]);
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

/** Reusable Leaflet map with pluggable tile provider (OSM default, Carto light/dark,
 * Esri satellite). Consumers stay the same when the provider swaps. */
export function RestaurantMap({
  center, zoom = 14, markers = [], circles = [], polygons = [],
  height = 320, className, onClick, followCenter, tileProvider = "osm",
}: Props) {
  const tile = TILES[tileProvider];
  return (
    <div className={cn("relative isolate z-0 w-full rounded-lg overflow-hidden border", className)} style={{ height }}>
      <MapContainer
        center={[center.latitude, center.longitude]}
        zoom={zoom}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer attribution={tile.attribution} url={tile.url} />
        <Recenter center={center} follow={followCenter} zoom={zoom} />
        <ClickHandler onClick={onClick} />
        <AutoResize />
        {polygons.map((p, i) => (
          <Polygon
            key={`poly-${i}`}
            positions={p.points}
            pathOptions={{ color: p.color, fillColor: p.color, fillOpacity: p.fillOpacity ?? 0.12, weight: 2 }}
          />
        ))}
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
          >{(m.popup || m.label) && <Popup autoPanPadding={[24, 24]} maxWidth={280}>{m.popup || m.label}</Popup>}</Marker>
        ))}
      </MapContainer>
    </div>
  );
}
