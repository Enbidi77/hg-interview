import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Leaf } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useView } from "@/lib/api";
import { useStore } from "@/stores";
import { day } from "@/lib/rules";
import { Section, Photo } from "@/features/products";
export default function Home() {
  const { products, categories, promotions } = useView(),
    recent = useStore((s) => s.recent),
    [slide, select] = useState(0);
  const marker = useRef<HTMLDivElement>(null),
    [more, reveal] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    observer.observe(marker.current!);
    return () => observer.disconnect();
  }, []);
  const items = products.filter((p) => p.active),
    promos = promotions.filter(
      (p) => p.active && p.start <= day() && p.end >= day() && p.used < p.limit,
    ),
    promo = promos[slide - 1];
  return (
    <>
      <div
        className="hero"
        style={
          promo
            ? {
                backgroundImage:
                  "linear-gradient(90deg,#052818a8,transparent 80%),url(" +
                  (promo
                    ? slide % 2
                      ? "/0.webp"
                      : "/2.webp"
                    : "/farm1920.webp") +
                  ")",
              }
            : undefined
        }
      >
        <div key={slide}>
          <span className="row">
            <Leaf />
            {promo ? "MÃ " + promo.code : "TINH HOA MIỀN TÂY"}
          </span>
          <h1>
            {promo ? (
              promo.banner
            ) : (
              <>
                Nông sản tươi ngon
                <br />
                mỗi ngày
              </>
            )}
          </h1>
          <Link to={promo ? "/products?sale=1" : "/products"}>
            Khám phá ngay <ArrowRight />
          </Link>
        </div>
        <div className="dots">
          {[0, ...promos].map((_, i) => (
            <button
              aria-label={"Trang " + (i + 1)}
              className={slide === i ? "current" : ""}
              onClick={() => select(i)}
              key={i}
            />
          ))}
        </div>
        <aside>
          {[-1, 1].map((n) => (
            <button
              key={n}
              aria-label={n < 0 ? "Trước" : "Sau"}
              onClick={() =>
                select((slide + n + promos.length + 1) % (promos.length + 1))
              }
            >
              {n < 0 ? <ChevronLeft /> : <ChevronRight />}
            </button>
          ))}
        </aside>
      </div>
      <section>
        <div className="heading spread">
          <h2>Danh mục sản phẩm</h2>
          <Link className="more row" to="/products">
            Xem tất cả <ChevronRight />
          </Link>
        </div>
        <div className="cats">
          {categories.map((c) => (
            <Link key={c.id} to={"/categories/" + c.id}>
              <Photo name={c.name} src={c.image} />
              {c.name}
            </Link>
          ))}
        </div>
      </section>
      <Section title="Sản phẩm nổi bật" items={items} to="/products" />
      <div ref={marker} />
      {more && (
        <>
          <Section
            title="Sản phẩm bán chạy"
            items={[...items].sort((a, b) => b.sold - a.sold)}
            to="/products?sort=popular"
          />
          <Section
            title="Trái cây theo mùa"
            items={items.filter((p) => p.category === "1").slice(2)}
            to="/categories/1"
          />
          <Section
            title="Ưu đãi dành cho bạn"
            items={items.filter((p) => p.discount)}
            to="/products?sale=1"
          />
          {recent.length > 0 && (
            <Section
              title="Đã xem gần đây"
              items={recent.flatMap((id) => items.filter((p) => p.id === id))}
              to="/products?recent=1"
            />
          )}
        </>
      )}
    </>
  );
}
