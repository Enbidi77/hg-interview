import { format } from "date-fns";
import type { Line, Product, Promo, Order, Payment, Item } from "@/types";
export const money = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
}).format;
export const day = (d = new Date()) => format(d, "yyyy-MM-dd");
export const available = (p: Product) => p.stock - p.reserved;
export const price = (p: Product, unit = p.unit, group = "Lẻ") =>
  Math.round(
    (p.price *
      p.units[unit] *
      (100 - p.discount) *
      (group === "Sỉ" ? 95 : group === "Phân phối" ? 90 : 100)) /
      10000,
  );
export class Problem extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export function check(
  ok: unknown,
  message = "Thông tin không hợp lệ",
  status = 400,
): asserts ok {
  if (!ok) throw new Problem(message, status);
}
export function quote(
  products: Product[],
  lines: Line[],
  group: string,
): Item[] {
  return lines.map((l) => {
    const p = products.find((x) => x.id === l.id);
    check(
      p?.active && Object.hasOwn(p.units, l.unit),
      "Sản phẩm không còn bán",
      409,
    );
    check(Number.isSafeInteger(l.qty) && l.qty > 0);
    return {
      ...l,
      name: p.name,
      category: p.category,
      price: price(p, l.unit, group),
      base: Math.round(l.qty * p.units[l.unit] * 1e6) / 1e6,
    };
  });
}
export function totals(
  items: Item[],
  code = "",
  promos: Promo[] = [],
  delivery = "Tiêu chuẩn",
) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const promo = promos.find(
    (p) =>
      p.code === code &&
      p.active &&
      p.used < p.limit &&
      day() >= p.start &&
      day() <= p.end &&
      subtotal >= p.min,
  );
  const discount = promo
    ? Math.min(
        subtotal,
        promo.percent
          ? Math.round((subtotal * promo.value) / 100)
          : promo.value,
      )
    : 0;
  const shipping = !subtotal
    ? 0
    : delivery === "Nhanh"
      ? 45000
      : subtotal >= 500000
        ? 0
        : 25000;
  return {
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
  };
}
export function requirements(items: Item[]) {
  const grouped = new Map<string, number>();
  for (const i of items)
    grouped.set(
      i.id,
      Math.round(((grouped.get(i.id) || 0) + i.base) * 1e6) / 1e6,
    );
  return grouped;
}
export const next = [[1, 5], [2, 5], [3, 5], [4], [], []];
export function paid(o: Order, payments: Payment[]) {
  return payments
    .filter((p) => p.order === o.id)
    .reduce((n, p) => n + p.amount, 0);
}
export function paymentState(o: Order, p: Payment[]) {
  const sum = paid(o, p);
  return sum >= o.total
    ? "Đã thanh toán"
    : sum > 0
      ? "Thanh toán một phần"
      : p.some((x) => x.order === o.id)
        ? "Đã hoàn tiền"
        : "Chưa thanh toán";
}
