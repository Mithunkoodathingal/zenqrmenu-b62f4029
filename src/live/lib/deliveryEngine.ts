// Reusable distance / delivery-fee / ETA calculators. Any surface that needs
// these numbers imports from here — never inlined.
import { distanceKm } from "./geocoding";

export interface DeliveryQuoteInput {
  restaurant: { latitude: number; longitude: number };
  customer: { latitude: number; longitude: number };
  maxKm: number;
  freeKm: number;
  chargePerExtraKm: number;
  averagePrepMinutes?: number;
  /** min per km used to estimate on-road time. Default 3 min/km. */
  minutesPerKm?: number;
  minimumOrder?: number;
  subtotal?: number;
}

export interface LocalDeliveryQuote {
  distanceKm: number;
  insideArea: boolean;
  deliveryCharge: number;
  freeDeliveryRemainingKm: number;
  chargeableKm: number;
  prepMinutes: number;
  travelMinutes: number;
  etaMinutes: number;
  minimumMet: boolean;
  minimumShortfall: number;
}

export function estimateDeliveryQuote(input: DeliveryQuoteInput): LocalDeliveryQuote {
  const dist = distanceKm(
    { lat: input.restaurant.latitude, lng: input.restaurant.longitude },
    { lat: input.customer.latitude, lng: input.customer.longitude }
  );
  const insideArea = dist <= input.maxKm;
  const chargeableKm = Math.max(0, dist - input.freeKm);
  const deliveryCharge = insideArea ? Math.round(chargeableKm * input.chargePerExtraKm) : 0;
  const prep = input.averagePrepMinutes ?? 20;
  const travel = Math.round(dist * (input.minutesPerKm ?? 3));
  const minimumMet = input.minimumOrder == null || input.subtotal == null
    ? true : input.subtotal >= input.minimumOrder;
  return {
    distanceKm: dist,
    insideArea,
    deliveryCharge,
    freeDeliveryRemainingKm: Math.max(0, input.freeKm - dist),
    chargeableKm,
    prepMinutes: prep,
    travelMinutes: travel,
    etaMinutes: prep + travel,
    minimumMet,
    minimumShortfall: minimumMet ? 0 : (input.minimumOrder! - (input.subtotal ?? 0)),
  };
}

// -------- Multi-zone architecture (future-ready) --------

export type ZoneShape =
  | { type: "circle"; centerLat: number; centerLng: number; radiusKm: number }
  | { type: "polygon"; coordinates: Array<[number, number]> }; // [lat,lng]

export interface DeliveryZoneRule {
  id: string;
  name: string;
  shape: ZoneShape;
  pricing: {
    freeDeliveryKm?: number;
    chargePerExtraKm?: number;
    flatFee?: number;
    minimumOrder?: number;
  };
  priority?: number; // lower wins on overlap
  enabled: boolean;
}

/** Ray-casting point-in-polygon. */
function pointInPolygon(pt: [number, number], polygon: Array<[number, number]>) {
  const [lat, lng] = pt;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [yi, xi] = polygon[i];
    const [yj, xj] = polygon[j];
    const intersect = (xi > lng) !== (xj > lng) && lat < ((yj - yi) * (lng - xi)) / (xj - xi + Number.EPSILON) + yi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function pointInZone(pt: { latitude: number; longitude: number }, shape: ZoneShape) {
  if (shape.type === "circle") {
    return distanceKm({ lat: pt.latitude, lng: pt.longitude },
      { lat: shape.centerLat, lng: shape.centerLng }) <= shape.radiusKm;
  }
  return pointInPolygon([pt.latitude, pt.longitude], shape.coordinates);
}

/** Pick the highest-priority enabled zone containing the customer. */
export function findZoneFor(
  pt: { latitude: number; longitude: number },
  zones: DeliveryZoneRule[]
): DeliveryZoneRule | undefined {
  return [...zones]
    .filter((z) => z.enabled && pointInZone(pt, z.shape))
    .sort((a, b) => (a.priority ?? 100) - (b.priority ?? 100))[0];
}
