import { apiClient } from "@live/lib/apiClient";

// Restaurant QR generation & retrieval. Existing table QR uses fetchTables().
// Pickup / delivery QRs are one-per-restaurant, may return signed URLs.
// TODO(backend-contract)
const P = {
  tableQr:    (tableId: string | number) => `/menu/api/qr/table/${tableId}/`,
  pickupQr:   "/menu/api/qr/pickup/",
  deliveryQr: "/menu/api/qr/delivery/",
};

export const qrApi = {
  table: (tableId: string | number) => apiClient.get<{ url: string; image?: string }>(P.tableQr(tableId)),
  pickup: () => apiClient.get<{ url: string; image?: string }>(P.pickupQr),
  delivery: () => apiClient.get<{ url: string; image?: string }>(P.deliveryQr),
};
