# Test guide

Run pnpm test for service, reporting and React Testing Library tests. Run pnpm e2e with Chrome installed. Playwright reuses localhost:5173 or starts Vite. Each width uses an isolated context and fresh seed. The test switches users within a context so the staff member sees the customer order. It checks search, refresh, checkout, order history, reservation, delivery and the dashboard count. No external account is needed.

Build production and run node scripts/offline.mjs with port 4173 free. For manual tests check 320px, tablet, desktop, dark mode, keyboard, reduced motion, archived products, promo expiry, overlapping carts and address errors. Admin settings inject network and HTTP errors. Press Thử lại to restore normal operation. Browser tests do not prove SQL isolation, gateway reconciliation or physical iOS installation.

## Local verification

- The two Chrome projects run both the sales journey and an admin persistence journey (product, category, customer, promotion and stock edits).
- The homepage was checked for horizontal overflow at 320, 375, 430, 768, 1024, 1280 and 1440 pixels.
- A Lighthouse 13.8.0 simulated mobile run on the optimized MSW homepage returned Performance 97, Accessibility 100, Best Practices 100 and SEO 100. This is a local lab observation before final gallery refinements. It does not assess the future API, physical devices or every route. Results vary by machine.
