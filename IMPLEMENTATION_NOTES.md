# OrbitDine frontend implementation notes

## Included changes
- Leaflet marker images are bundled locally instead of loaded from unpkg.
- Delivery tracking validates coordinates and avoids plotting missing coordinates at `0,0`. OpenStreetMap tile failures trigger an alternate CARTO tile layer.
- QR previews render to a PNG blob and fall back to a no-logo QR if a restaurant logo cannot be loaded. QR downloads also have a no-logo fallback and report errors.
- New QR customization defaults to no embedded logo to keep QR generation reliable; the logo can still be enabled in customization.
- Subscription checkout now creates a backend Razorpay order and verifies the Razorpay callback with Django before refreshing subscription state.
- Removed simulated subscription purchase/renewal UI. Manual renewal is available by choosing the current plan again.
- Preserved the previously prepared production i18n initialization fix.

## Build and deploy
Run `npm ci`, `npm run lint`, `npm test`, and `npm run build`. Deploy the newly generated build using the existing Render Static Site configuration.

The source build was not executed in the preparation environment because dependency installation did not complete. Complete the commands above locally or in CI before production deployment.
