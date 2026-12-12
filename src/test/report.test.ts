import { it, expect } from "vitest";
import { seed } from "@/mocks/data";
import { report } from "@/features/reports/model";
import { day } from "@/lib/rules";
it("counts an order with two items once and respects partial payment", () => {
  const db = seed(),
    o = db.orders[4];
  db.orders = [o];
  db.payments = [{ date: o.date, order: o.id, amount: 10000 }];
  const r = report(db, o.date, o.date, day());
  expect(r.count).toBe(1);
  expect(r.net).toBe(o.subtotal);
  expect(r.outstanding).toBe(o.total - 10000);
  expect(r.products.reduce((s, p) => s + p.value, 0)).toBe(r.net);
});
