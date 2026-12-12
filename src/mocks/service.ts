import { z } from "zod";
import type { View, User } from "@/types";
import { check, day, Problem, available } from "@/lib/rules";
import { seed, type DB } from "./data";
import { place, transition } from "./orders";
const text = z.string().trim().min(1),
  email = z.email().toLowerCase(),
  password = z.string().min(6),
  identity = z.object({
    email,
    name: text,
    phone: z.string().regex(/^0\d{9}$/),
    addresses: z.array(text),
    notify: z.boolean(),
  });
const positive = z.number().int().positive(),
  natural = z.number().int().nonnegative();
const product = z.object({
  name: text,
  sku: text,
  category: text,
  images: z.array(text).min(1),
  origin: text,
  description: text,
  price: positive,
  cost: natural,
  discount: natural.max(99),
  unit: text,
  units: z.record(text, z.number().positive().min(0.000001)),
  pack: text,
  active: z.boolean(),
});
const promotion = z.object({
  code: text.toUpperCase(),
  value: positive,
  percent: z.boolean(),
  min: natural,
  start: z.iso.date(),
  end: z.iso.date(),
  limit: positive,
  active: z.boolean(),
  banner: text,
});
export function view(db: DB, me: User | null): View {
  const manager = me && me.role !== "customer",
    admin = me?.role === "admin";
  const orders = db.orders.filter((o) => manager || o.user === me?.id);
  return {
    me,
    orders,
    products: db.products.map((p) => (admin ? p : { ...p, cost: 0 })),
    customers: manager ? db.customers.filter((c) => c.role === "customer") : [],
    categories: db.categories,
    payments: db.payments.filter((p) => orders.some((o) => o.id === p.order)),
    movements: manager ? db.movements : [],
    promotions: db.promotions.filter((p) => admin || p.active),
  };
}
export function serve(db: DB, path: string, token: string, body: unknown) {
  const me = db.customers.find((u) => u.id === db.sessions[token]) || null;
  const [resource, id, action] = path.split("/");
  if (resource === "store") return view(db, me);
  if (path === "auth/login" || path === "auth/forgot") {
    const b = z
        .object({ email, password, phone: z.string().optional() })
        .parse(body),
      user = db.customers.find((u) => u.email === b.email);
    check(user, "Không tìm thấy tài khoản", 404);
    if (id === "forgot") {
      check(user.phone === b.phone, "Sai số điện thoại");
      db.passwords[user.id] = b.password;
      return "";
    }
    check(db.passwords[user.id] === b.password, "Sai mật khẩu", 401);
    const session = crypto.randomUUID();
    db.sessions[session] = user.id;
    return session;
  }
  if (path === "auth/logout") {
    delete db.sessions[token];
    return "";
  }
  if (
    path === "auth/register" ||
    path === "profile" ||
    (resource === "customers" && me?.role === "admin")
  ) {
    if (path === "profile") check(me, "Cần đăng nhập", 401);
    const old =
      path === "profile"
        ? me
        : resource === "customers"
          ? db.customers.find((u) => u.id === id && u.role === "customer")
          : null;
    const fields = identity.parse(body);
    check(
      !db.customers.some((u) => u.email === fields.email && u !== old),
      "Email đã tồn tại",
    );
    const group =
      resource === "customers"
        ? z.object({ group: z.enum(["Lẻ", "Sỉ", "Phân phối"]) }).parse(body)
            .group
        : old?.group || "Lẻ";
    if (old) {
      Object.assign(old, fields, { group });
      return old.id;
    }
    const uid = crypto.randomUUID();
    db.passwords[uid] = z.object({ password }).parse(body).password;
    db.customers.push({ ...fields, id: uid, role: "customer", group });
    return uid;
  }
  check(me, "Cần đăng nhập", 401);
  if (resource === "orders") {
    if (!id) return place(db, me, body);
    return transition(
      db,
      me,
      id,
      ["", "confirm", "process", "ship", "deliver", "cancel"].indexOf(action),
    );
  }
  check(me.role === "admin", "Không có quyền", 403);
  if (resource === "reset") {
    Object.assign(db, seed());
    return "";
  }
  if (resource === "inventory") {
    const b = z
        .object({ qty: z.number().int(), unit: text, note: text })
        .parse(body),
      p = db.products.find((p) => p.id === id);
    check(p && Object.hasOwn(p.units, b.unit) && b.qty);
    const delta = +(b.qty * p.units[b.unit]).toFixed(6);
    check(available(p) + delta >= 0, "Không thể trừ vào hàng đã giữ", 409);
    p.stock = +(p.stock + delta).toFixed(6);
    db.movements.unshift({ id, date: day(), delta, reserved: 0, note: b.note });
    return id;
  }
  const key = id || crypto.randomUUID();
  if (resource === "products") {
    const p = product.parse(body),
      old = db.products.find((x) => x.id === id);
    check(
      db.categories.some((c) => c.id === p.category) &&
        p.units[p.unit] === 1 &&
        !db.products.some((x) => x.sku === p.sku && x !== old),
      "Kiểm tra danh mục, đơn vị gốc và SKU",
    );
    if (old) {
      check(old.unit === p.unit, "Không đổi đơn vị gốc sau khi tạo");
      Object.assign(old, p);
    } else
      db.products.push({
        ...p,
        id: key,
        stock: z.object({ stock: natural }).parse(body).stock,
        reserved: 0,
        sold: 0,
      });
  } else if (resource === "categories") {
    const c = z.object({ name: text, image: text }).parse(body),
      old = db.categories.find((x) => x.id === id);
    if (old) Object.assign(old, c);
    else db.categories.push({ ...c, id: key });
  } else if (resource === "promotions") {
    const p = promotion.parse(body),
      old = db.promotions.find((x) => x.id === id);
    check(
      p.start <= p.end &&
        (!p.percent || p.value <= 100) &&
        !db.promotions.some((x) => x.code === p.code && x !== old),
      "Kiểm tra mã, ngày và mức giảm",
    );
    if (old) Object.assign(old, p);
    else db.promotions.push({ ...p, id: key, used: 0 });
  } else throw new Problem("Không tìm thấy", 404);
  return key;
}
