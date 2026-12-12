# ASP.NET Core handoff

Implement the projection and commands in docs/api-contract.md in a versioned controller or map separate REST endpoints in src/lib/api. Use application services for pricing, workflow validation and ledger writes. Map DTOs explicitly, publish OpenAPI, validate all inputs and return localized errors. Switch VITE_ENABLE_MOCKS to false and set VITE_API_BASE_URL. Do not ship a demo reset endpoint or demo credentials.

Replace mock tokens with an identity provider, authenticated server sessions, verified recovery and server-enforced role and ownership policies. Protect cookies against CSRF, constrain CORS, rate-limit sensitive actions, redact logs, validate uploaded images and serve over TLS. Never trust client group, balance, status or payment assertions. Use signed, deduplicated gateway events and reconciliation.

Within one SQL Server transaction, lock the order or transition it conditionally from the expected state. Recalculate aggregate base units, sort product IDs and run the following once per balance with EF Core or parameterized Dapper.

```sql
UPDATE Inventory
SET Reserved = Reserved + @required
WHERE WarehouseId = @warehouse AND ProductId = @product
  AND @required > 0 AND OnHand - Reserved >= @required;
IF @@ROWCOUNT <> 1 THROW 50001, 'Inventory conflict', 1;
```

Roll back every row on any failure and return HTTP 409. Insert movements and status history before commit. Shipping conditionally decrements both balances. Cancellation conditionally releases reserved stock. Enforce check constraints and test contention and deadlock retries against SQL Server. Persist a canonical payload hash, user-scoped unique key and response with the new order. Handle racing inserts by reading the winner and comparing payload hashes. Apply conditional promotion usage limits in the same transaction. Browser storage provides no production concurrency guarantees.
