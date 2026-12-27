# Public portfolio UI verification

Verified on 2026-12-26 against the production build using `node scripts/check-public-ui.mjs` and the existing local Chrome debug endpoint on port 9222. The script defaults to a Vite preview on localhost:5174; set `PORTFOLIO_UI_ORIGIN` to use another preview origin.

- English and Arabic checked at 1440px, 390px and 320px: Home, services, About, Journey, Projects, Contact and Assistant. Screenshots reviewed for desktop services, Arabic Home, Journey and Contact. Longer headings fit and feature lists retain usable width.
- Language survives refresh and route changes. Document language, RTL/LTR layout, navigation highlight and assistant answers/history respond to switching. Arabic heading words remain connected.
- All five existing services retain artwork, colors and reveal animations. Detail buttons/dialogs, service metadata and decorative numbers were removed. Every service links to `/contact`.
- Contact checks cover name/email/phone validation, English and Arabic country search, review, success messages and repeated clicks. Intercepted submissions retain canonical `Websites`, `Egypt`, `Not specified` and E.164 phone values. No API requests reach the backend during these checks.
- Existing service and artwork reveals checked with motion enabled after switching languages. Responsive checks also run with reduced motion. No frontend runtime exceptions observed.
- Production build passes. Lint reports only the two existing warnings in ProjectGallery and AIAssistant. Vite retains its bundle-size advisory.

Backend, database, JWT, Telegram, admin implementation and API helper were not changed by this UI work. The previous backend integration and smoke verification in [INTEGRATION.md](INTEGRATION.md) is reused; no backend suite, migration or live submission was repeated.
