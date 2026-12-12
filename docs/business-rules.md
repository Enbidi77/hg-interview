# Sales and stock

```mermaid
stateDiagram-v2
  [*] --> Pending
  Pending --> Confirmed: reserve all
  Pending --> Cancelled
  Confirmed --> Processing
  Confirmed --> Cancelled: release
  Processing --> Cancelled: release
  Processing --> Shipping: deduct and release
  Shipping --> Delivered: collect balance
```

Checkout requires valid contact details, positive integer quantities and current product units. Price is base price times unit factor after product and customer reductions, rounded to integer VND. Retail pays regular price, wholesale receives 5% off and distributor receives 10% off. One active code can further reduce merchandise, capped at subtotal. Valid dates are inclusive. Redemption occurs on creation and cancellation does not restore a use. Standard shipping costs 25,000 VND or zero from 500,000 VND before discounts. Express costs 45,000 VND.

Available = on hand minus reserved. Aggregate all lines by product after converting with its own factors. Four 25 kg bags consume 100 kg. The low-stock threshold is 10 base units. Pending orders make no reservation. Only staff or admins can confirm. Customers can cancel their own pending orders. The API enforces terminal states. A transfer creates a simulated payment immediately. Cancellation offsets collected funds with a negative payment. Delivery records the outstanding amount. Payment state derives independently from signed records.

## Reporting

Date filters are inclusive local dates. Count each order once. Use delivered orders grouped by placement date for merchandise, order frequency, net average and growth versus the preceding equal-length period. Gross merchandise uses purchased line prices after group and product reductions. Subtract order discounts for net merchandise. Shipping is separate. Product and category splits allocate the discount proportionally with the final line taking the rounding remainder. Ranking uses net revenue. Payments collected sum signed records by payment date, including prepayments and refunds. Outstanding is the positive balance on delivered orders including delivery, using all payments for those orders. Today, month, customer count and current low stock ignore the selected period. The initial stock is an opening snapshot with illustrative historical movements.
