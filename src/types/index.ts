export type Role = "customer" | "staff" | "admin";
export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: string[];
  group: string;
  role: Role;
  notify: boolean;
};
export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  images: string[];
  origin: string;
  description: string;
  price: number;
  cost: number;
  discount: number;
  unit: string;
  units: Record<string, number>;
  pack: string;
  stock: number;
  reserved: number;
  active: boolean;
  sold: number;
};
export type Category = { id: string; name: string; image: string };
export type Promo = {
  id: string;
  code: string;
  percent: boolean;
  value: number;
  min: number;
  start: string;
  end: string;
  limit: number;
  used: number;
  active: boolean;
  banner: string;
};
export type Line = { id: string; unit: string; qty: number };
export type Item = Line & {
  name: string;
  price: number;
  base: number;
  category: string;
};
export const statuses = [
  "Chờ xác nhận",
  "Đã xác nhận",
  "Đang xử lý",
  "Đang giao",
  "Đã giao",
  "Đã hủy",
];
export type Order = {
  id: string;
  user: string;
  name: string;
  phone: string;
  address: string;
  method: string;
  delivery: string;
  note: string;
  date: string;
  items: Item[];
  status: number;
  history: { status: number; date: string }[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
};
export type Payment = { order: string; amount: number; date: string };
export type Movement = {
  id: string;
  date: string;
  delta: number;
  reserved: number;
  note: string;
};
export type Data = {
  products: Product[];
  categories: Category[];
  customers: User[];
  orders: Order[];
  payments: Payment[];
  movements: Movement[];
  promotions: Promo[];
};
export type View = Data & { me: User | null };
