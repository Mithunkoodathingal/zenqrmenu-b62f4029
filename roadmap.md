# Roadmap

- [x] Port every live-site page, dashboard tab, staff and kitchen app into the demo, styled with the demo theme
- [x] Demo server answers every API call; simulated payments and Google sign-in
- [x] Logistics: Super Admin console, restaurant Delivery Wallet, Porter checkout pricing, booking on READY, tracking and settlements (demo)
- [ ] Going live (waits on the owner): real API address, payment keys and Google sign-in client, then set VITE_DEMO_MODE=off
- [ ] Logistics go-live (waits on the backend): Porter Enterprise account, Razorpay split settlement, endpoints in docs/logistics-api.md

- [x] Subscription: centralized plans, trial, entitlements, usage limits and simulated billing
- [x] Subscription: dashboard/pricing integration and end-to-end verification
- [ ] Subscription go-live (waits on Django billing): verified payments, recurring authorization, server-enforced entitlements and contracts in docs/subscriptions.md
- [x] Staff and rider sign-in, role-specific screens, branch-limited data, branch picker across the dashboard
- [x] Branch-specific tables/QR and reviews (owner and diner), rider handover-code confirmation, Porter code on tracking
- [x] Branded invoices; working alert preferences with a sent-message log (simulated delivery)
- [ ] Staff/branch go-live (waits on the backend): endpoints and rules in docs/staff-branch-access.md, an email provider and a WhatsApp Business provider
