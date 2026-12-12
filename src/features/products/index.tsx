import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
  useLocation,
} from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import {
  Heart,
  Plus,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ArrowLeft,
  MapPin,
  ChevronRight,
} from "lucide-react";
import { m as motion } from "motion/react";
import { useView } from "@/lib/api";
import { money, available, price } from "@/lib/rules";
import type { Product } from "@/types";
import { useStore, update, notify } from "@/stores";
import { Button, Sheet, Empty, Quantity } from "@/components/ui";
import { add } from "@/features/cart/model";
export function Photo({ src, name }: { src: string; name: string }) {
  return (
    <img
      loading="lazy"
      src={src}
      alt={name}
      onError={(e) => {
        e.currentTarget.src = "/farm960.webp";
      }}
    />
  );
}
function Favorite({ id }: { id: string }) {
  const favorites = useStore((s) => s.favorites),
    yes = favorites.includes(id);
  return (
    <button
      aria-label="Yêu thích"
      aria-pressed={yes}
      className="heart"
      onClick={() =>
        update({
          favorites: yes
            ? favorites.filter((x) => x !== id)
            : [...favorites, id],
        })
      }
    >
      <Heart fill={yes ? "currentColor" : "none"} />
    </button>
  );
}
export function Price({ p, unit = p.unit }: { p: Product; unit?: string }) {
  const group = useView().me?.group;
  return (
    <div className="price">
      {money(price(p, unit, group))} <small>/ {unit}</small>
      {p.discount > 0 && <del>{money(p.price * p.units[unit])}</del>}
    </div>
  );
}
export function ProductCard({ p }: { p: Product }) {
  return (
    <motion.article className="product" whileTap={{ scale: 0.98 }}>
      <Link to={"/products/" + p.id}>
        <Photo name={p.name} src={p.images[0]} />
        {!!p.discount && <b className="discount">−{p.discount}%</b>}
        <div className="info">
          <small className="row">
            <MapPin size={14} />
            {p.origin}
          </small>
          <h3>{p.name}</h3>
          <Price p={p} />
        </div>
      </Link>
      <Favorite id={p.id} />
      <button
        className="plus"
        disabled={available(p) < 1}
        aria-label={"Thêm " + p.name}
        onClick={() => add([{ id: p.id, unit: p.unit, qty: 1 }])}
      >
        {available(p) < 1 ? "Hết" : <Plus />}
      </button>
    </motion.article>
  );
}
export function Grid({
  items,
  list = false,
}: {
  items: Product[];
  list?: boolean;
}) {
  return items.length ? (
    <div className={list ? "list stack" : "products"}>
      {items.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  ) : (
    <Empty>Chưa có sản phẩm phù hợp</Empty>
  );
}
export function Section({
  title,
  items,
  to,
}: {
  title: string;
  items: Product[];
  to: string;
}) {
  return (
    <section>
      <div className="spread heading">
        <h2>{title}</h2>
        <Link className="more row" to={to}>
          Xem tất cả <ChevronRight />
        </Link>
      </div>
      <Grid items={items.slice(0, 4)} />
    </section>
  );
}
export function Filters({
  params,
  set,
}: {
  params: URLSearchParams;
  set: (k: string, v: string) => void;
}) {
  const { categories } = useView();
  return (
    <div className="stack">
      <label>
        Danh mục
        <select
          value={params.get("cat") || ""}
          onChange={(e) => set("cat", e.target.value)}
        >
          <option value="">Tất cả</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {["min", "max"].map((k) => (
        <label key={k}>
          {k === "min" ? "Giá từ" : "Đến giá"}
          <input
            type="number"
            min="0"
            value={params.get(k) || ""}
            onChange={(e) => set(k, e.target.value)}
          />
        </label>
      ))}
      <label className="row">
        <input
          type="checkbox"
          checked={!!params.get("stock")}
          onChange={(e) => set("stock", e.target.checked ? "1" : "")}
        />
        Còn hàng
      </label>
      <Link to="/products">Xóa bộ lọc</Link>
    </div>
  );
}
const normalize = (v: string) =>
  v.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
export default function Catalog() {
  const { products, categories, me } = useView(),
    { favorites, recent } = useStore(),
    [params, setParams] = useSearchParams(),
    { id } = useParams(),
    fav = useLocation().pathname === "/favorites";
  const get = (k: string) => params.get(k) || "",
    cat = params.has("cat") ? get("cat") : id,
    sort = get("sort"),
    page = Number(get("page")) || 1,
    list = !!get("list");
  function set(k: string, v: string) {
    params.set(k, v);
    if (k !== "page") params.delete("page");
    setParams(params, { replace: true });
  }
  const cost = (p: Product) => price(p, p.unit, me?.group);
  const items = products.filter(
    (p) =>
      p.active &&
      (!fav || favorites.includes(p.id)) &&
      (!cat || p.category === cat) &&
      (!get("stock") || available(p) > 0) &&
      cost(p) >= Number(get("min")) &&
      cost(p) <= Number(get("max") || Infinity) &&
      normalize(p.name + " " + p.origin).includes(normalize(get("q"))) &&
      (!get("sale") || p.discount) &&
      (!get("recent") || recent.includes(p.id)),
  );
  if (sort === "new") items.reverse();
  if (sort === "popular") items.sort((a, b) => b.sold - a.sold);
  if (sort === "asc" || sort === "desc")
    items.sort((a, b) => (cost(a) - cost(b)) * (sort === "asc" ? 1 : -1));
  return (
    <div className="stack">
      <h1>
        {fav
          ? "Yêu thích"
          : categories.find((c) => c.id === cat)?.name || "Sản phẩm"}{" "}
        <small>({items.length})</small>
      </h1>
      <div className="row flex-wrap">
        <Sheet
          title="Bộ lọc"
          trigger={
            <Button variant="outline">
              <SlidersHorizontal />
              Bộ lọc
            </Button>
          }
        >
          <Filters
            params={
              new URLSearchParams({
                ...Object.fromEntries(params),
                cat: cat || "",
              })
            }
            set={set}
          />
        </Sheet>
        <select
          aria-label="Sắp xếp"
          value={sort}
          onChange={(e) => set("sort", e.target.value)}
        >
          <option value="">Nổi bật</option>
          <option value="popular">Bán chạy</option>
          <option value="new">Mới nhất</option>
          <option value="asc">Giá tăng dần</option>
          <option value="desc">Giá giảm dần</option>
        </select>
        <button
          aria-label="Đổi bố cục"
          onClick={() => set("list", list ? "" : "1")}
        >
          {list ? <LayoutGrid /> : <List />}
        </button>
      </div>
      <Grid items={items.slice((page - 1) * 12, page * 12)} list={list} />
      <div className="row justify-center">
        {Array.from({ length: Math.ceil(items.length / 12) }, (_, i) => (
          <button
            className={page === i + 1 ? "primary" : ""}
            key={i}
            onClick={() => {
              set("page", String(i + 1));
              scrollTo(0, 0);
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
function Gallery({ product }: { product: Product }) {
  const gallery = useRef<HTMLDivElement>(null);
  return (
    <div className="stack">
      <div className="gallery" ref={gallery}>
        {product.images.map((src, i) => (
          <Photo src={src} name={product.name} key={i} />
        ))}
      </div>
      <div className="row">
        {product.images.map((src, i) => (
          <button
            key={i}
            className="thumb"
            aria-label={"Ảnh " + (i + 1)}
            onClick={() =>
              gallery.current?.scrollTo({
                left: gallery.current.clientWidth * i,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              })
            }
          >
            <Photo src={src} name={product.name} />
          </button>
        ))}
      </div>
    </div>
  );
}
export function Detail() {
  const { products } = useView(),
    { id } = useParams(),
    p = products.find((p) => p.id === id && p.active),
    [qty, setQty] = useState(1),
    [choice, choose] = useState(""),
    nav = useNavigate();
  useEffect(() => {
    if (p)
      update((s) => ({
        recent: [p.id, ...s.recent.filter((x) => x !== p.id)].slice(0, 12),
      }));
  }, [p]);
  if (!p) return <Empty>Sản phẩm không còn bán</Empty>;
  const unit = choice || p.unit;
  function submit(buy: boolean) {
    if (!p) return;
    if (qty * p.units[unit] > available(p)) return notify("Không đủ hàng");
    add([{ id: p.id, qty, unit }], buy);
    if (buy) nav("/checkout");
  }
  return (
    <>
      <Link to="/products" className="row mb-4">
        <ArrowLeft />
        Sản phẩm
      </Link>
      <div className="split">
        <Gallery product={p} />
        <div className="panel stack relative">
          <Favorite id={p.id} />
          <small>
            {p.sku} · {p.origin}
          </small>
          <h1>{p.name}</h1>
          <Price p={p} unit={unit} />
          <p>
            {p.pack} · Còn {available(p)} {p.unit}{" "}
            {p.discount > 0 && " · Giảm " + p.discount + "%"}
          </p>
          <details open>
            <summary>Mô tả sản phẩm</summary>
            {p.description}
          </details>
          <div className="row flex-wrap">
            <select
              aria-label="Đơn vị"
              value={unit}
              onChange={(e) => choose(e.target.value)}
            >
              {Object.keys(p.units).map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
            <Quantity value={qty} onChange={setQty} />
          </div>
          <div className="actions glass spread">
            <Button variant="outline" onClick={() => submit(false)}>
              Thêm vào giỏ
            </Button>
            <Button onClick={() => submit(true)}>Mua ngay</Button>
          </div>
        </div>
      </div>
      <Section
        title="Có thể bạn thích"
        items={products.filter(
          (x) => x.id !== id && x.active && x.category === p.category,
        )}
        to={"/categories/" + p.category}
      />
    </>
  );
}
