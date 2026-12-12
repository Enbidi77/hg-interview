# Proposed SQL Server model

[![Detailed SQL Server entity relationship diagram for HG Nông Sản](database-diagram.png)](database-diagram.png)

[Zoomable SVG](database-diagram.svg) · [Full-resolution PNG](database-diagram.png)

The diagram expands the proposed model with suggested column names and SQL types. To update both images, edit [the diagram source](../scripts/database-diagram.mjs) and run `node scripts/database-diagram.mjs` from the project root with Chrome installed.

## Relationships

All Id columns are bigint primary keys except IdempotencyKeys and Inventory, whose composite keys are listed below. Use bigint VND, decimal(19,6) quantities, datetimeoffset timestamps, nvarchar labels and rowversion on mutable entities. Persist normalized identifiers. FK relationships are shown below.

```mermaid
erDiagram
 Roles ||--o{ Users : role
 Users ||--o| Customers : identity
 CustomerGroups ||--o{ Customers : tier
 Customers ||--o{ Addresses : owns
 Customers ||--o{ Orders : places
 Categories ||--o{ Products : classifies
 Products ||--o{ ProductPrices : priced
 CustomerGroups ||--o{ ProductPrices : receives
 Products ||--|{ ProductUnits : conversion
 Warehouses ||--o{ Inventory : holds
 Products ||--o{ Inventory : balance
 Inventory ||--o{ InventoryMovements : logs
 Users ||--o{ InventoryMovements : actor
 Orders ||--o{ InventoryMovements : reason
 Promotions o|--o{ Orders : applied
 Orders ||--|{ OrderItems : contains
 ProductUnits ||--o{ OrderItems : purchased
 Orders ||--o{ Payments : settles
 Orders ||--|{ OrderStatusHistory : tracks
 Users ||--o{ OrderStatusHistory : actor
 Users ||--o{ IdempotencyKeys : owns
 Orders ||--o| IdempotencyKeys : result
```

| Table                 | Important columns and constraints                                                                                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Roles, CustomerGroups | Code unique, Name                                                                                                                                                                                |
| Users                 | RoleId FK, EmailNormalized unique, PasswordHash, Active                                                                                                                                          |
| Customers             | UserId unique FK, CustomerGroupId FK, Name, Phone indexed                                                                                                                                        |
| Addresses             | CustomerId FK indexed, Street, Province, IsDefault filtered unique per customer                                                                                                                  |
| Categories            | Name unique, ImageUrl                                                                                                                                                                            |
| Products              | CategoryId FK, SKU unique, Name, Active, Cost, BaseUnit, index(CategoryId, Active)                                                                                                               |
| ProductPrices         | ProductId and CustomerGroupId FKs, StartsAt, Amount, unique(ProductId, CustomerGroupId, StartsAt)                                                                                                |
| ProductUnits          | ProductId FK, Code, Factor positive, unique(ProductId, Code), one base factor 1                                                                                                                  |
| Warehouses            | Code unique, Name                                                                                                                                                                                |
| Inventory             | PK(WarehouseId, ProductId) both FKs, OnHand >= Reserved >= 0                                                                                                                                     |
| InventoryMovements    | composite Inventory FK, OrderId nullable FK, UserId FK, Delta, ReservedDelta, CreatedAt, index(WarehouseId, ProductId, CreatedAt)                                                                |
| Orders                | CustomerId FK, PromotionId nullable FK, Number unique, shipping address snapshot, Status, CreatedAt, Subtotal, Discount, Shipping, Total, index(Status, CreatedAt), index(CustomerId, CreatedAt) |
| OrderItems            | OrderId and ProductUnitId FKs, name, category and factor snapshots, Quantity, UnitPrice, index(OrderId)                                                                                          |
| Payments              | OrderId FK, external Reference unique, SignedAmount, PaidAt indexed, index(OrderId)                                                                                                              |
| Promotions            | Code unique, StartsAt, EndsAt, UsageLimit, Used, Active, Kind, Value, Minimum, Banner                                                                                                            |
| OrderStatusHistory    | OrderId and UserId FKs, Status, ChangedAt, index(OrderId, ChangedAt)                                                                                                                             |
| IdempotencyKeys       | PK(UserId FK, RequestKey), PayloadHash, OrderId unique FK, Response, CreatedAt indexed                                                                                                           |

Archive referenced products and retain price and fulfillment history. The order reference on a manual movement may be null.
