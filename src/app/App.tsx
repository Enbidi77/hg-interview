import {
  lazy,
  Suspense,
  useEffect,
  useState,
  Component,
  type ReactNode,
} from "react";
import { Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { LazyMotion, MotionConfig, m as motion } from "motion/react";
import { useData } from "@/lib/api";
import { toast, useStore } from "@/stores";
import Header, { Intro } from "./Header";
const features = () => import("./animation").then((m) => m.default);
const Home = lazy(() => import("@/features/home")),
  Catalog = lazy(() => import("@/features/products")),
  Detail = lazy(() =>
    import("@/features/products").then((m) => ({ default: m.Detail })),
  );
const Preview = import.meta.env.DEV
  ? lazy(() => import("./Preview"))
  : () => null;
const Admin = lazy(() => import("@/features/dashboard/Admin"));
const Cart = lazy(() => import("@/features/cart")),
  Checkout = lazy(() => import("@/features/checkout")),
  OrderPage = lazy(() => import("@/features/orders")),
  Profile = lazy(() => import("@/features/profile")),
  Auth = lazy(() => import("@/features/auth"));
class Boundary extends Component<{ children: ReactNode }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <a href="/">Đã có lỗi. Về trang chủ</a>
    ) : (
      this.props.children
    );
  }
}
export default function App() {
  const { data, error, refetch } = useData(),
    dark = useStore((s) => s.dark),
    message = toast((s) => s.message),
    { pathname: path } = useLocation(),
    [online, set] = useState(navigator.onLine);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  useEffect(() => {
    scrollTo(0, 0);
  }, [path]);
  useEffect(() => {
    const sync = () => set(navigator.onLine);
    window.addEventListener("offline", sync);
    window.addEventListener("online", sync);
    return () => {
      window.removeEventListener("offline", sync);
      window.removeEventListener("online", sync);
    };
  }, []);
  if (!data && !online)
    return (
      <main className="stack">
        <h1>HG Nông Sản</h1>
        <p>Đang ngoại tuyến. Vui lòng kết nối mạng để tiếp tục mua sắm.</p>
        <button onClick={() => location.reload()}>Thử lại</button>
      </main>
    );
  if (!data)
    return (
      <main>
        {error ? (
          <button
            onClick={() => {
              localStorage.removeItem("failure");
              refetch();
            }}
          >
            {error.message} · Thử lại
          </button>
        ) : (
          <div className="skeleton animate-pulse">Đang tải…</div>
        )}
      </main>
    );
  const guard = (node: ReactNode) =>
    data.me ? node : <Navigate to="/login" state={{ from: path }} replace />;
  return (
    <LazyMotion features={features}>
      <MotionConfig reducedMotion="user">
        {path.startsWith("/admin") ? (
          <header className="glass">
            <div className="wrap spread">
              <Link className="logo" to="/">
                HG Nông Sản
              </Link>
              <Link to="/profile">{data.me?.name || "Tài khoản"}</Link>
            </div>
          </header>
        ) : (
          <Header />
        )}
        <main>
          {!online && (
            <div className="error">Đang ngoại tuyến · Chưa thể đặt hàng</div>
          )}
          {["/", "/search", "/products", "/favorites"].includes(path) ||
          path.startsWith("/categories/") ? (
            <Intro />
          ) : null}
          <Boundary key={path}>
            <Suspense fallback={<div className="skeleton animate-pulse" />}>
              <motion.div
                initial={path === "/" ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
              >
                <Routes>
                  <Route path="/" element={<Home />} />
                  {[
                    "/products",
                    "/categories/:id",
                    "/search",
                    "/favorites",
                  ].map((p) => (
                    <Route key={p} path={p} element={<Catalog />} />
                  ))}
                  <Route path="/products/:id" element={<Detail />} />
                  {import.meta.env.DEV && (
                    <Route path="/design" element={<Preview />} />
                  )}
                  <Route
                    path="/admin/*"
                    element={guard(
                      data.me?.role === "customer" ? (
                        <Link to="/">403 · Không có quyền truy cập</Link>
                      ) : (
                        <Admin />
                      ),
                    )}
                  />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/checkout" element={guard(<Checkout />)} />
                  {["/orders", "/orders/:id", "/checkout/success/:id"].map(
                    (p) => (
                      <Route path={p} key={p} element={guard(<OrderPage />)} />
                    ),
                  )}
                  <Route path="/profile/*" element={guard(<Profile />)} />
                  {["/login", "/register", "/forgot-password"].map((p) => (
                    <Route path={p} key={p} element={<Auth />} />
                  ))}
                  <Route
                    path="*"
                    element={<Link to="/">404 · Về trang chủ</Link>}
                  />
                </Routes>
              </motion.div>
            </Suspense>
          </Boundary>
        </main>
        {message && (
          <motion.div
            role="status"
            className="toast"
            initial={{ y: 20 }}
            animate={{ y: 0 }}
          >
            {message}
          </motion.div>
        )}
      </MotionConfig>
    </LazyMotion>
  );
}
