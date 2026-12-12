import { checkout } from "@/features/checkout/schema";
import {
  check,
  quote,
  requirements,
  available,
  totals,
  next,
  day,
  paid,
} from "@/lib/rules";
import type { User, Order } from "@/types";
import type { DB } from "./data";
import { z } from "zod";
const schema = checkout.extend({
  lines: z
    .array(
      z.object({
        id: z.string(),
        qty: z.number().int().positive(),
        unit: z.string(),
        price: z.number().int(),
      }),
    )
    .min(1),
  code: z.string(),
  total: z.number().int(),
  key: z.uuid(),
});
function stocks(db: DB, items: Order["items"], validate: boolean) {
  return Array.from(requirements(items), ([id, n]) => {
    const p = db.products.find((x) => x.id === id);
    check(
      p && (!validate || (p.active && available(p) >= n)),
      "Không đủ hàng: " + (p?.name || id),
      409,
    );
    return { p, n };
  });
}
export function place(db: DB, u: User, body: unknown) {
  check(u.role === "customer", "Chỉ dành cho khách hàng", 403);
  const b = schema.parse(body),
    key = u.id + ":" + b.key,
    payload = JSON.stringify(b),
    prior = db.keys[key];
  if (prior) {
    check(prior.payload === payload, "Mã yêu cầu đã dùng cho đơn khác", 409);
    return prior.id;
  }
  const items = quote(db.products, b.lines, u.group),
    bill = totals(items, b.code, db.promotions, b.delivery);
  check(
    Number.isSafeInteger(bill.total) &&
      items.every((i) => i.price > 0 && Number.isSafeInteger(i.price * i.qty)),
    "Giá trị đơn hàng không hợp lệ",
  );
  check(
    !b.code || bill.discount,
    "Mã không còn hiệu lực hoặc chưa đủ điều kiện",
    409,
  );
  check(
    b.total === bill.total &&
      items.every((it, i) => it.price === b.lines[i].price),
    "Giá đã thay đổi. Kiểm tra và xác nhận lại.",
    409,
  );
  stocks(db, items, true);
  if (b.code) db.promotions.find((p) => p.code === b.code)!.used++;
  const id = "HG" + (1001 + db.orders.length),
    date = day();
  db.orders.unshift({
    ...checkout.parse(b),
    id,
    date,
    status: 0,
    user: u.id,
    items,
    ...bill,
    history: [{ status: 0, date }],
  });
  if (b.method === "Chuyển khoản mô phỏng")
    db.payments.unshift({ order: id, date, amount: bill.total });
  db.keys[key] = { id, payload };
  return id;
}
export function transition(db: DB, u: User, id: string, status: number) {
  const o = db.orders.find((o) => o.id === id);
  check(o, "Không tìm thấy đơn", 404);
  check(
    u.role !== "customer" ||
      (u.id === o.user && status === 5 && o.status === 0),
    "Không có quyền",
    403,
  );
  check(next[o.status].includes(status), "Trạng thái không hợp lệ", 409);
  const date = day();
  if (status === 1 || status === 3 || (status === 5 && o.status > 0)) {
    const rows = stocks(db, o.items, status === 1);
    check(
      status === 1 || rows.every(({ p, n }) => p.reserved >= n && p.stock >= n),
      "Sai số lượng giữ chỗ",
      409,
    );
    for (const { p, n } of rows) {
      const delta = status === 3 ? -n : 0,
        reserved = status === 1 ? n : -n;
      p.stock = +(p.stock + delta).toFixed(6);
      p.reserved = +(p.reserved + reserved).toFixed(6);
      db.movements.unshift({ id: p.id, date, delta, reserved, note: id });
    }
  }
  if (status === 4) {
    for (const it of o.items)
      db.products.find((p) => p.id === it.id)!.sold += it.qty;
  }
  const amount =
    status === 4
      ? o.total - paid(o, db.payments)
      : status === 5
        ? -paid(o, db.payments)
        : 0;
  if (amount) db.payments.unshift({ order: id, date, amount });
  o.status = status;
  o.history.push({ status, date });
  return id;
}
