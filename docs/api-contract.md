# HTTP contract

Base URL defaults to /api/v1. Requests and responses are JSON. Send Authorization Bearer followed by the simulated token if present. Success returns { "data": ... }. Command results are string IDs, a login token or an empty string. Failures return { "message": "Không đủ hàng" }. Codes include 400 validation, 401 authentication, 403 permission, 404 lookup, 409 conflict and 500 internal. The Axios timeout is 4500 ms. The admin settings page can inject these errors, timeouts and offline failures. Retry clears injection.

## Reads

GET /store returns the View projection in src/types/index.ts with me, products, categories, customers, orders, payments, movements and promotions. Anonymous requests see the public catalog. Customer records, prices and history are scoped by role. Staff read operations data. Cost is admin-only. Inventory is embedded in products. Reports are computed from authorized facts. The demo filters, sorts and pages locally (q, cat, stock, min, max, sort, page, list, sale, recent). A future paged API should return items, total, page and pageSize.

## Commands (POST)

| Path                                                                | Body                                                                  |
| ------------------------------------------------------------------- | --------------------------------------------------------------------- |
| /auth/login                                                         | email, password                                                       |
| /auth/register                                                      | name, email, phone, password, addresses, notify                       |
| /auth/forgot                                                        | email, phone, new password in password                                |
| /auth/logout                                                        | empty object                                                          |
| /profile                                                            | name, email, phone, addresses, notify                                 |
| /orders                                                             | checkout fields, key, lines, total, code                              |
| /orders/{id}/{action}                                               | empty object for confirm, process, ship, deliver or cancel            |
| /products, /categories, /customers, /promotions                     | create using the corresponding type, with password for a new customer |
| /products/{id}, /categories/{id}, /customers/{id}, /promotions/{id} | replace editable fields, active=false archives a product              |
| /inventory/{id}                                                     | signed qty, unit, note                                                |
| /reset                                                              | empty object, admin only                                              |

Example POST /orders for the seeded retail customer

```json
{
  "name": "Nguyễn Minh Duy",
  "phone": "0901234510",
  "address": "12 Đường 30/4, Cần Thơ",
  "delivery": "Tiêu chuẩn",
  "method": "Khi nhận hàng",
  "note": "",
  "key": "e7fb05c3-49f6-40ff-a54c-3ea68747c446",
  "lines": [{ "id": "3", "qty": 1, "unit": "kg", "price": 34200 }],
  "total": 59200,
  "code": ""
}
```

Response on a fresh seed

```json
{ "data": "HG1201" }
```

Prices and total are comparison values. The service recomputes all charges and stores immutable line snapshots. Reuse the UUID and identical normalized payload on retry. A changed payload with the same key returns 409.
