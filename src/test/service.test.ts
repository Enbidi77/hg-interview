import { it, expect } from "vitest";
import { seed } from "@/mocks/data";
import { serve } from "@/mocks/service";
import { place, transition } from "@/mocks/orders";
import { quote, totals, available, paid } from "@/lib/rules";
it("prices converted units and discounts once, reserves atomically and releases", () => {
  const db = seed(),
    [u] = db.customers,
    s = db.customers[30],
    p = db.products[2];
  p.stock = 100;
  const lines = quote(
    db.products,
    [{ id: p.id, unit: "bao", qty: 4 }],
    u.group,
  );
  expect(lines[0].base).toBe(100);
  expect(lines[0].price).toBe(855000);
  const bill = totals(lines, "HG10", db.promotions);
  expect(bill.total).toBe(3078000);
  const b = {
    key: crypto.randomUUID(),
    lines,
    name: u.name,
    address: u.addresses[0],
    phone: u.phone,
    delivery: "Nhanh",
    method: "Khi nhận hàng",
    note: "",
    code: "HG10",
    total: bill.total + 45000,
  };
  const id = place(db, u, b),
    id2 = place(db, u, { ...b, key: crypto.randomUUID() });
  expect(place(db, u, b)).toBe(id);
  expect(() => place(db, u, { ...b, note: "x" })).toThrow();
  expect(() => serve(db, "orders/" + id + "/confirm", "", {})).toThrow();
  expect(() => transition(db, u, id, 1)).toThrow();
  transition(db, s, id, 1);
  expect(available(p)).toBe(0);
  expect(() => transition(db, s, id2, 1)).toThrow();
  transition(db, s, id, 5);
  expect(available(p)).toBe(100);
  expect(() => transition(db, s, id, 1)).toThrow();
  p.price = 2;
  expect(() => place(db, u, { ...b, key: crypto.randomUUID() })).toThrow();
  for (const st of [1, 2, 3, 4]) transition(db, s, id2, st);
  expect(db.orders[0].items[0].price).toBe(855000);
  expect(p.stock).toBe(0);
  expect(paid(db.orders[0], db.payments)).toBe(b.total);
});
