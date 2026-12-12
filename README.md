# HG Nông Sản

Vietnamese mobile-first farm shop and sales operations demonstration for Cần Thơ. All products, people, prices and policies are fictional. Local WebP images were generated for this demo. They illustrate product families and do not document actual farms or SKUs.

## Run locally

Use Node 24 and pnpm 10.33.4. Run `pnpm install --frozen-lockfile` then `pnpm dev`. Open the printed localhost URL. The default development server starts MSW. Use a current browser with service workers and IndexedDB enabled. Choose Tài khoản and a one-click demo role, or use the following credentials.

| Role     | Email       | Password |
| -------- | ----------- | -------- |
| Customer | duy@hg.vn   | demo123  |
| Staff    | staff@hg.vn | demo123  |
| Admin    | admin@hg.vn | demo123  |

Try searching ST25, placing an order, signing out and signing in as staff in the same browser. Confirm, process, ship and deliver the new order. Sign in as admin to inspect reports. HG10 takes 10% off orders from 100,000 VND. MUA20 deducts 20,000 VND at the same threshold.

## Commands

- `pnpm dev` starts the interactive demo and /design.
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm e2e` and `pnpm format` run individual checks or formatting.
- `pnpm check` runs TypeScript, ESLint, Vitest and the production build.
- `pnpm build:demo` followed by `pnpm preview` runs the optimized MSW demo without Workbox.
- `pnpm build` followed by `pnpm preview` serves the installable PWA. This mode needs the future API or a compatible test server.
- `node scripts/offline.mjs` checks offline startup after a production build.

## Read further

[Architecture](docs/architecture.md) · [Contract](docs/api-contract.md) · [Database](docs/database-design.md) · [Rules](docs/business-rules.md) · [Design](docs/design-system.md) · [Deployment](docs/deployment.md) · [Testing](docs/testing.md) · [Integration](docs/backend-integration.md)

## Scope

Mock authentication, browser persistence and route guards are for demonstration only. Passwords are stored in plain text in the local demo database. Use synthetic credentials exclusively. There is no actual payment, email, freight, remote notification or backend service. Sessions, carts and mock sales belong to the browser origin. Reset in Quản lý bán hàng → Cài đặt. The current store projection, client pagination and single database record target small datasets. Split reads, introduce server pagination and add reconciliation before scaling.
