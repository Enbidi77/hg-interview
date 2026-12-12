# Frontend architecture

```mermaid
flowchart TD
  Routes --> Features
  Features --> Query[TanStack Query]
  Features --> Zustand --> LocalStorage
  Query --> Axios
  Axios -->|demo| MSW --> IndexedDB
  Axios -->|production| API[Future ASP.NET Core API] --> Services --> SQL[SQL Server]
```

src/main.tsx starts the appropriate worker before mounting the React providers. src/app owns lazy routing, shell and error handling. src/features contains domain pages, cart operations and the report projection. src/components/ui holds reusable presentation and Radix dialogs. src/lib/api centralizes Axios requests, the token-scoped store query and mutation invalidation. src/lib/rules contains deterministic currency, conversion, validation and status functions. src/mocks holds seed data, command validation and transaction handlers. src/stores persists only client preferences, token, recent IDs, favorites, promotion input and cart lines. Query data stays in memory. URL parameters own search and filters. Checkout uses React Hook Form and Zod.

Each mock request opens an IndexedDB read/write transaction, reads the latest snapshot, runs synchronous domain operations, then commits a single record. Exceptions skip the write. This intentionally trades throughput for reproducible demo behavior. It cannot coordinate devices. No UI feature imports seed data. The mock and production workers must run on separate origins or in separate builds.
