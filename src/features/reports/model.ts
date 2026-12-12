import { statuses, type Data } from "@/types";
import { available, paid } from "@/lib/rules";
type Bucket = { name: string; value: number; count: number; quantity: number };
function group() {
  const map = new Map<string, Bucket>();
  return {
    add(key: string, value: number, quantity = 0) {
      const b = map.get(key) || { name: key, value: 0, count: 0, quantity: 0 };
      b.value += value;
      b.quantity += quantity;
      b.count++;
      map.set(key, b);
    },
    list: () => Array.from(map.values()),
  };
}
export function report(data: Data, start: string, end: string, today: string) {
  const days = group(),
    months = group(),
    products = group(),
    customers = group(),
    categories = group(),
    states = group();
  const range = (date: string) => date >= start && date <= end;
  const orders = data.orders.filter((o) => range(o.date)),
    sales = orders.filter((o) => o.status === 4);
  let gross = 0,
    discount = 0,
    shipping = 0,
    outstanding = 0;
  for (const o of orders) states.add(statuses[o.status], 1);
  for (const o of sales) {
    const net = o.subtotal - o.discount;
    gross += o.subtotal;
    discount += o.discount;
    shipping += o.shipping;
    outstanding += Math.max(0, o.total - paid(o, data.payments));
    days.add(o.date, net);
    months.add(o.date.slice(0, 7), net);
    customers.add(o.name + " · " + o.user, net);
    let left = net;
    o.items.forEach((i, index) => {
      const share =
        index === o.items.length - 1
          ? left
          : Math.round((i.qty * i.price * net) / (o.subtotal || 1));
      left -= share;
      products.add(i.name, share, i.base);
      categories.add(
        data.categories.find((c) => c.id === i.category)?.name || i.category,
        share,
      );
    });
  }
  const sorted = (a: Bucket, b: Bucket) => a.name.localeCompare(b.name);
  const daily = days.list().sort(sorted),
    monthly = months.list().sort(sorted);
  const collected = data.payments
    .filter((p) => range(p.date))
    .reduce((s, p) => s + p.amount, 0);
  const sum = (prefix: string) =>
    data.orders.reduce(
      (s, o) =>
        s +
        (o.status === 4 && o.date.startsWith(prefix)
          ? o.subtotal - o.discount
          : 0),
      0,
    );
  const duration = Date.parse(end) - Date.parse(start) + 86400000;
  const prev = data.orders
    .filter(
      (o) =>
        o.status === 4 &&
        o.date < start &&
        Date.parse(o.date) >= Date.parse(start) - duration,
    )
    .reduce((s, o) => s + o.subtotal - o.discount, 0);
  const net = gross - discount;
  return {
    gross,
    discount,
    shipping,
    net,
    collected,
    outstanding,
    daily,
    monthly,
    products: products.list().sort((a, b) => b.value - a.value),
    categories: categories.list(),
    customers: customers.list(),
    states: states.list(),
    count: orders.length,
    cancelled: orders.filter((o) => o.status === 5),
    pending: orders.filter((o) => !o.status).length,
    average: sales.length ? Math.round(net / sales.length) : 0,
    growth: prev ? Math.round((100 * (net - prev)) / prev) + "%" : "—",
    today: sum(today),
    month: sum(today.slice(0, 7)),
    low: data.products.filter((p) => available(p) < 10).length,
  };
}
