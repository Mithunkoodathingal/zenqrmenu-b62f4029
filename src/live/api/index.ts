// Central export for the Django REST API service layer.
export * from "./client";
export * from "./types";
export { authApi } from "./auth";
export { restaurantsApi } from "./restaurants";
export { menuApi } from "./menu";
export { ordersApi } from "./orders";
export { staffApiRaw } from "./staff";
export { kdsApiRaw, kitchenNotesApi } from "./kds";
export { attendanceApi, breaksApi } from "./attendance";
export { paymentsApiRaw, auditApiRaw } from "./payments";
export { subscriptionsApi } from "./subscriptions";
export { aiApi } from "./ai";
