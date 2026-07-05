// Barrel for future feature APIs. Each module owns its endpoint list so
// swapping/adjusting a backend path stays local to one file.
// TODO(backend-contract): fill in remaining domains once Django team shares
// exact paths (receipts, refunds, otp, deliveryPartners, analytics, reconciliation).
export * from "./delivery";
