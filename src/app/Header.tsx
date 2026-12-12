import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  House,
  LayoutGrid,
  Heart,
  Package,
  UserRound,
  Bell,
  ShoppingBag,
  Search,
  MapPin,
  ChevronDown,
  Sprout,
} from "lucide-react";
import { m as motion } from "motion/react";
import { useState, useRef, useEffect } from "react";
import { useStore } from "@/stores";
import { useView } from "@/lib/api";
import AvatarMenu from "./AvatarMenu";
import { Sheet } from "@/components/ui";
import { statuses } from "@/types";
const links = [
  ["/", "Trang chủ", House],
  ["/products", "Sản phẩm", LayoutGrid],
  ["/favorites", "Yêu thích", Heart],
  ["/orders", "Đơn hàng", Package],
  ["/profile", "Tài khoản", UserRound],
] as const;
function SearchBar() {
  const [params] = useSearchParams(),
    nav = useNavigate(),
    timer = useRef<number>(0),
    [q, set] = useState(params.get("q") || "");
  const keyword = params.get("q") || "";
  useEffect(() => {
    set(keyword);
    return () => clearTimeout(timer.current);
  }, [keyword]);
  function search(v: string) {
    clearTimeout(timer.current);
    nav("/search?q=" + encodeURIComponent(v), {
      replace: location.pathname === "/search",
    });
  }
  return (
    <form
      className="search row"
      onSubmit={(e) => {
        e.preventDefault();
        search(q);
      }}
    >
      <Search />
      <input
        aria-label="Tìm kiếm nông sản"
        type="search"
        value={q}
        placeholder="Tìm kiếm nông sản..."
        onChange={(e) => {
          const v = e.target.value;
          set(v);
          clearTimeout(timer.current);
          timer.current = window.setTimeout(() => search(v), 350);
        }}
      />
    </form>
  );
}
export default function Header() {
  const { me, orders, promotions } = useView(),
    count = useStore((s) => s.cart.reduce((n, i) => n + i.qty, 0));
  return (
    <header className="glass">
      <div className="wrap spread">
        <Link className="logo row" to="/">
          <Sprout />
          HG Nông Sản
        </Link>
        <nav className="glass">
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to}>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.i
                      transition={{
                        type: "spring",
                        damping: 26,
                        stiffness: 330,
                      }}
                      layoutId="nav"
                    />
                  )}
                  <Icon />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="row tools">
          <Sheet
            title="Thông báo"
            trigger={
              <button aria-label="Thông báo">
                <Bell />
              </button>
            }
          >
            <div className="stack mt-4">
              {me?.notify === false ? (
                "Đã tắt thông báo"
              ) : (
                <>
                  {orders.slice(0, 3).map((o) => (
                    <Link key={o.id} to={"/orders/" + o.id}>
                      {o.id} · {statuses[o.status]}
                    </Link>
                  ))}
                  {promotions.map((p) => (
                    <p key={p.id}>
                      {p.code} · {p.banner}
                    </p>
                  ))}
                </>
              )}
            </div>
          </Sheet>
          <Link aria-label={"Giỏ hàng " + count} to="/cart">
            <ShoppingBag />
            <motion.b
              key={count}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
            >
              {count}
            </motion.b>
          </Link>
          <AvatarMenu />
        </div>
      </div>
    </header>
  );
}
export function Intro() {
  const { me } = useView(),
    home = useLocation().pathname === "/";
  return (
    <div className="intro spread">
      {home && (
        <div>
          <b>Xin chào, {me?.name.split(" ").pop() || "bạn"}!</b>
          <Link className="row" to="/profile/addresses">
            <MapPin />
            {me?.addresses[0] || "Ninh Kiều, Cần Thơ"}
            <ChevronDown />
          </Link>
        </div>
      )}
      <SearchBar />
    </div>
  );
}
