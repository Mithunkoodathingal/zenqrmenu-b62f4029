// Builds the customer-facing URL for a given QR type.
// Existing dine-in QR at /menu/:tableId keeps working.
// TODO(backend-contract): confirm slug for pickup/delivery QRs; currently
// scoped by restaurant id.
export function buildDineInQRUrl(origin: string, tableId: number | string) {
  return `${origin}/menu/${tableId}`;
}
export function buildPickupQRUrl(origin: string, restaurantId: number | string) {
  return `${origin}/order/pickup/${restaurantId}`;
}
export function buildDeliveryQRUrl(origin: string, restaurantId: number | string) {
  return `${origin}/order/delivery/${restaurantId}`;
}
