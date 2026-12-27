# Frontend API integration

Development uses https://localhost:7122 consistently in the API helper, .env.example and .env.development.local. Both Visual Studio project launch profiles expose that HTTPS endpoint and the HTTP redirect endpoint at http://localhost:5212. Start the API with Visual Studio F5 (either project profile), or dotnet run --launch-profile https, and npm run dev. Use http://localhost:5173 exactly; the API intentionally rejects other frontend origins, including 127.0.0.1. Trust the standard ASP.NET Core development certificate when setting up the machine. Call HTTPS directly: cross-origin browser preflight requests cannot use the HTTP-to-HTTPS redirect.

For deployment, set VITE_API_URL to the HTTPS backend origin and configure that exact frontend origin in the backend's existing Cors:AllowedOrigins setting. Leaving VITE_API_URL empty in production uses same-origin /api routes and requires a reverse proxy. Never place credentials or signing keys in VITE variables. JWTs are held in sessionStorage, cleared on logout/401 and rejected at expiration; no preview or demo access exists.

The guided form reviews the request before POST, maps skipped budget to "Not specified", blocks repeated clicks and only shows confirmation after success. No automatic POST retries are made. The existing API does not provide idempotency keys, so after an ambiguous connection failure the server may already have saved the request.

Dashboard search, filters and pagination use the server. Ordering follows the API's newest-first contract. Dates and the seven activity counts use UTC. The activity chart obtains exact daily totals with seven pageSize=1 queries, avoiding incomplete counts from the current page.

## Verification (2026-12-26)

- Previous backend 8/8 integration tests and complete local smoke evidence reused; no backend rebuild, suite rerun, migration or database reset.
- Frontend production build passed. Lint has only three existing warnings in unrelated components.
- Restricted CORS checked against the running API: localhost:5173 accepted, untrusted origin denied; anonymous administration returns 401.
- Production frontend submitted one real request; SQL persistence and the existing Telegram service's delivery log confirmed the same request. Only its unique test record was deleted.
- Desktop and 390px browser contract checks passed: review, validation, 429, duplicate click guard, new conversation, login, server pagination/search/filters, details/contact links, status/notes, deletion, logout, 401 and expired sessions. Admin API responses in these checks were intercepted fixtures, not live admin authentication.
- Live admin sign-in and visual confirmation of a submitted request in the authenticated dashboard remain pending: the user chose to verify locally later. No admin credentials were requested in chat or changed.

Vite excludes the existing .perf artifact directory from file watching to avoid Windows file locks from temporary browser profiles.

## Targeted browser checks

Serve a build configured with VITE_API_URL=http://localhost:5212 at http://localhost:5173 and start a dedicated Chrome test instance with remote debugging port 9222 and a temporary profile outside this repository. Run npm run test:integration and npm run test:integration -- --mobile. The default checks intercept every API request and modify no database records. The --real option submits a real public request and must only be used with targeted cleanup of the unique frontend-<timestamp>@example.invalid record printed on success; it also triggers Telegram. It does not test live admin login. Existing backend end-to-end smoke evidence remains documented in the backend README.
