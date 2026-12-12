import { subDays } from "date-fns";
import { day, quote, totals } from "@/lib/rules";
import type { Data, Product, User } from "@/types";
export type DB = Data & {
  sessions: Record<string, string>;
  passwords: Record<string, string>;
  keys: Record<string, { payload: string; id: string }>;
};
const names = [
  "Xoài cát Hòa Lộc",
  "Sầu riêng Ri6",
  "Gạo thơm ST25",
  "Bưởi da xanh",
  "Dừa xiêm Bến Tre",
  "Khoai lang tím",
  "Hạt điều rang muối",
  "Mật ong hoa nhãn",
  "Gạo lứt đỏ",
  "Cà chua chín cây",
  "Xà lách xoăn",
  "Cà rốt Đà Lạt",
  "Cà phê Robusta",
  "Tiêu đen Phú Quốc",
  "Chuối sấy giòn",
  "Nước cam ép",
  "Xoài cát Chu",
  "Sầu riêng Monthong",
  "Gạo Jasmine",
  "Bưởi Năm Roi",
  "Dừa dứa",
  "Khoai tím Nhật",
  "Hạt điều tách vỏ",
  "Mật ong rừng",
  "Gạo huyết rồng",
  "Cà chua hữu cơ",
  "Xà lách mỡ",
  "Cà rốt hữu cơ",
  "Cà phê Arabica",
  "Tiêu sọ đen",
  "Chuối sấy mật ong",
  "Cam ép không đường",
  "Xoài cát vàng",
  "Sầu riêng hạt lép",
  "Gạo nàng thơm",
  "Bưởi hồng",
  "Dừa xiêm lùn",
  "Khoai lang mật tím",
  "Điều rang mộc",
  "Mật ong hoa cà phê",
];
const cities = [
  "Cần Thơ",
  "Vĩnh Long",
  "Đồng Tháp",
  "An Giang",
  "TP. Hồ Chí Minh",
];
export function seed(): DB {
  const categories = [
    "Trái cây",
    "Rau củ",
    "Gạo ngon",
    "Các loại hạt",
    "Đồ uống",
    "Đồ sấy",
    "Gia vị",
    "Mật ong",
  ].map((name, i) => ({
    name,
    id: String(i + 1),
    image: "/" + [0, 10, 2, 6, 15, 14, 13, 7][i] + ".webp",
  }));
  const products: Product[] = names.map((name, i) => {
    const j = i % 16,
      category = String([1, 1, 3, 1, 1, 2, 4, 8, 3, 2, 2, 2, 5, 7, 6, 5][j]),
      unit = j === 7 || j === 15 ? "chai" : j === 4 ? "trái" : "kg",
      origin = [
        "Tiền Giang",
        "Vĩnh Long",
        "Sóc Trăng",
        "Bến Tre",
        "Bến Tre",
        "Vĩnh Long",
        "Bình Phước",
        "Cần Thơ",
        "An Giang",
        "Đà Lạt",
        "Đà Lạt",
        "Đà Lạt",
        "Đắk Lắk",
        "Phú Quốc",
        "Đồng Tháp",
        "Vĩnh Long",
      ][j],
      price =
        ([65, 145, 38, 55, 18, 36, 260, 145, 45, 32, 48, 29, 240, 195, 125, 35][
          j
        ] +
          Math.floor(i / 16) * 4) *
        1000;
    const units: Record<string, number> = { [unit]: 1 };
    if (unit === "kg")
      Object.assign(units, {
        g: 0.001,
        bao: category === "3" ? 25 : 5,
        tấn: 1000,
      });
    else units.hộp = 6;
    return {
      id: String(i + 1),
      sku: "HG" + (100 + i),
      name,
      category,
      origin,
      images: ["/" + j + ".webp", "/detail" + j + ".webp"],
      unit,
      units,
      price,
      cost: (price * 0.7) | 0,
      discount: i % 4 === 0 ? 15 : i % 5 === 2 ? 10 : 0,
      stock: i % 10 === 8 ? 4 : 250 + i * 7,
      reserved: 0,
      sold: 0,
      active: true,
      pack:
        unit === "chai"
          ? "Chai 500 ml"
          : unit === "kg"
            ? "Túi 1 kg"
            : "Nguyên trái",
      description:
        name +
        " từ " +
        origin +
        ", được tuyển chọn và đóng gói tại nguồn. " +
        [
          "Vị ngọt tự nhiên, thích hợp dùng tươi.",
          "Bảo quản trong ngăn mát để giữ độ tươi.",
          "Hạt đều, thơm nhẹ, phù hợp cho bữa cơm gia đình.",
          "Giòn bùi, đậy kín sau khi mở.",
          "Đậm vị, ngon hơn khi dùng cùng đá.",
          "Sấy khô, tiện mang theo.",
          "Thơm nồng, dùng để tẩm ướp.",
          "Ngọt dịu, thích hợp pha trà.",
        ][+category - 1],
    };
  });
  const customers: User[] = Array.from({ length: 32 }, (_, i) => ({
    id: String(i + 1),
    name:
      ["Nguyễn Minh", "Trần Thanh", "Lê Hoàng", "Phạm Ngọc", "Võ Anh"][
        Math.floor(i / 7)
      ] +
      " " +
      ["Duy", "An", "Hà", "Thảo", "Nam", "Hương", "Tú"][i % 7],
    phone: "09012345" + (10 + i),
    email:
      (({ 0: "duy", 30: "staff", 31: "admin" } as Record<number, string>)[i] ||
        "kh" + i) + "@hg.vn",
    group: ["Lẻ", "Sỉ", "Phân phối"][i % 3],
    addresses: [12 + i + " Đường 30/4, " + cities[i % 5]],
    notify: true,
    role: i === 31 ? "admin" : i === 30 ? "staff" : "customer",
  }));
  const db: DB = {
    products,
    categories,
    customers,
    orders: [],
    movements: [],
    payments: [],
    sessions: {},
    keys: {},
    passwords: Object.fromEntries(customers.map((u) => [u.id, "demo123"])),
    promotions: ["HG10", "MUA20"].map((code, i) => ({
      code,
      id: String(i + 1),
      percent: !i,
      value: i ? 20000 : 10,
      min: 100000,
      start: day(subDays(new Date(), 30)),
      end: day(subDays(new Date(), -90)),
      limit: 300,
      used: 0,
      active: true,
      banner: i
        ? "Giảm 20.000 ₫ cho đơn từ 100.000 ₫"
        : "Ưu đãi 10% cho mùa thu hoạch",
    })),
  };
  for (let i = 0; i < 200; i++) {
    const u = customers[(i * 7) % 30],
      date = day(subDays(new Date(), Math.floor(i / 2))),
      status = i < 4 ? i : i % 13 === 0 ? 5 : 4,
      id = "HG" + (1200 - i);
    const items = quote(
        products,
        [products[(i * 13) % 40], products[(i + 7) % 40]].map((p) => ({
          id: p.id,
          unit: p.unit,
          qty: (i % 3) + 1,
        })),
        u.group,
      ),
      bill = totals(items);
    db.orders.push({
      id,
      user: u.id,
      date,
      status,
      history: (status === 5
        ? [0, 5]
        : Array.from({ length: status + 1 }, (_, j) => j)
      ).map((status) => ({ status, date })),
      name: u.name,
      address: u.addresses[0],
      phone: u.phone,
      method: "Khi nhận hàng",
      delivery: "Tiêu chuẩn",
      note: "",
      items,
      ...bill,
    });
    if (status === 4)
      db.payments.push({
        order: id,
        date,
        amount: i % 17 ? bill.total : bill.total / 2,
      });
    for (const it of items) {
      const p = products[+it.id - 1];
      if (status === 1 || status === 2) p.reserved += it.base;
      if (status === 4) p.sold += it.qty;
      if (status > 0 && status < 5)
        db.movements.push({
          id: p.id,
          date,
          delta: status >= 3 ? -it.base : 0,
          reserved: status < 3 ? it.base : 0,
          note: id,
        });
    }
  }
  return db;
}
