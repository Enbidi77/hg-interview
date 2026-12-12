import { describe, it, expect } from "vitest";
import { seed } from "@/mocks/data";
import { transition } from "@/mocks/orders";
import { serve, view } from "@/mocks/service";
import { quote, totals, day, paymentState } from "@/lib/rules";
describe("command boundaries", () => {
  it("does not reserve the first line if the second fails", () => {
    const db = seed(),
      o = db.orders[0],
      first = db.products[0],
      before = first.reserved;
    db.products[7].stock = 0;
    expect(() => transition(db, db.customers[30], o.id, 1)).toThrow(/Không đủ/);
    expect(first.reserved).toBe(before);
    expect(o.status).toBe(0);
  });
  it("protects inventory mutations and isolates customers", () => {
    const db = seed(),
      u = db.customers[0],
      token = serve(db, "auth/login", "", {
        email: u.email,
        password: "demo123",
      }) as string;
    expect(() =>
      serve(db, "inventory/1", token, { qty: 50, unit: "kg", note: "test" }),
    ).toThrow(/quyền/);
    expect(view(db, u).orders.every((o) => o.user === u.id)).toBe(true);
    expect(view(db, null).payments).toEqual([]);
  });
  it("rejects invalid unit and negative quantity", () => {
    const { products } = seed();
    for (const [unit, qty] of [
      ["kg", -1],
      ["box", 1],
    ] as const)
      expect(() => quote(products, [{ id: "1", unit, qty }], "Lẻ")).toThrow();
  });
  it("applies a fixed promotion once, enforcing usage limits", () => {
    const db = seed(),
      items = quote(db.products, [{ id: "1", qty: 3, unit: "kg" }], "Sỉ");
    expect(items[0].price).toBe(52488);
    expect(totals(items, "MUA20", db.promotions).total).toBe(162464);
    db.promotions[1].used = 300;
    expect(totals(items, "MUA20", db.promotions).discount).toBe(0);
  });
  it("refunds prepaid cancellations without changing item prices", () => {
    const db = seed(),
      o = db.orders[0];
    db.payments.push({ order: o.id, amount: o.total, date: day() });
    transition(db, db.customers[0], o.id, 5);
    expect(paymentState(o, db.payments)).toBe("Đã hoàn tiền");
  });
});
