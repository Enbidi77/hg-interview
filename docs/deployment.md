# Deployment checklist

1. Use pnpm install --frozen-lockfile. Run pnpm check and pnpm e2e.
2. Select a distinct origin for the demo. Run pnpm build:demo for an MSW-only static demo. Do not use this build with sensitive data.
3. For production supply VITE_API_BASE_URL and VITE_ENABLE_MOCKS=false at build time. Run pnpm build. Verify dist/sw.js, manifest and icons exist and mockServiceWorker.js is absent.
4. Serve dist at the HTTPS origin root. Rewrite application routes to index.html, exclude API and assets, proxy the API, set correct MIME types and avoid long-lived cache headers for worker scripts and HTML. Cache hashed assets immutably. Do not enable API response caching.
5. Verify login, checkout, retry, conflict, authorization and reporting against the server. Test install and reload offline. The cached shell shows a Vietnamese offline message. No orders are queued.
6. Check device accessibility, monitoring, backups, rollback, data retention and restore procedures. When switching modes clear old service worker registrations or use another origin. Vite variables are public.
