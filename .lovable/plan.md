This is a large multi-feature request touching i18n, theming, backend translation, and UI. Breaking it into 4 scoped workstreams:

## 1. Dashboard i18n coverage
- Extend `src/i18n/translations.ts` with a `dashboard` namespace: sidebar/tab labels (Menu, Orders, QR, Settings, Analytics), section headings (Manage Menu, Orders, etc.), button labels (Create Menu with AI, + Category, + Item, Save, Cancel, Delete, Edit, View), toast messages, empty states, and form field labels.
- Wire `useTranslation()` into: `DashboardPage`, `MenuManager`, `OrdersManager`, `QRManager`, `RestaurantSettings`, `AnalyticsDashboard`, `OnboardingWizard`, and the dashboard pieces of `AIMenuImportDialog`.
- Populate English + Hindi fully, other supported languages fallback to English (same pattern as existing pages namespace).

## 2. Owner-side content in selected language
- The dashboard language switcher already changes UI strings. Restaurant-entered data (item name, description, category, restaurant name, cuisine, address) stays as the owner typed it — that is by design (it's user data, not UI).
- Add inline helper text under those inputs reminding the owner they can type in any language, and ensure inputs use `dir="auto"` so RTL languages like Arabic render correctly. No backend changes.

## 3. Public menu independent language + auto-translation
- Add a `LanguageSwitcher` to `MenuViewPage` header, stored in a separate localStorage key (`zenqr_menu_lang`) so it does NOT affect the owner-side site language.
- For each visible item name + description + category name, translate on the fly using the **Lovable AI Gateway** (free Gemini model) with a small client-side cache keyed by `(text, target_lang)` in `sessionStorage` to avoid re-translating on every render.
- Item names → literal/transliterated translation prompt. Descriptions → natural meaning-preserving translation prompt. Categories → literal.
- When target language === source (English default), skip translation entirely. Show a tiny "Translating…" shimmer on first load per language.
- Requires enabling Lovable Cloud + AI Gateway (one-line confirmation in chat before adding).

## 4. Dark mode for website (excluding public menu)
- Add a `ThemeProvider` using `next-themes` (or a small custom provider writing `class="dark"` on `<html>`) with localStorage key `zenqr_theme`.
- Add a sun/moon toggle in `Navbar` (visible on home + all marketing/dashboard pages).
- Verify `src/index.css` has `.dark` token overrides — extend if missing so cards, surfaces, borders all read correctly in dark.
- Force light mode on `MenuViewPage` by removing the `dark` class on mount and restoring on unmount, so customer menu always renders in the restaurant's intended look.

## 5. Mobile layout fix for MenuManager buttons
Current order on mobile: `[Create Menu with AI]` `[+ Category]` then wraps to `[+ Item]`.
Change to: first row `[+ Category]` `[+ Item]` side-by-side, second row a full-width centered `[Create Menu with AI]` below.
Desktop/tablet layout untouched (single row, AI button first as today). Implemented via Tailwind responsive classes only — no logic changes.

## Technical notes
- New dependency: `next-themes` for theme toggle.
- Translation cache: `sessionStorage["zenqr_tr_cache"]` → `{ [lang]: { [text]: translated } }`, batch up to ~30 strings per AI call to keep latency low.
- AI Gateway call: `POST https://ai.gateway.lovable.dev/v1/chat/completions` with `google/gemini-2.5-flash`, system prompt instructing JSON-array output.
- All existing routes, API contracts, Razorpay flow, and auth remain unchanged.

## Open question
Public menu translation requires the Lovable AI Gateway (server-side key). Do you want me to enable Lovable Cloud + AI Gateway for that? If you prefer no AI usage, I can instead ship a static dictionary that translates only category names and leaves item names/descriptions in the owner's original language.