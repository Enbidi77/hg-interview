import { NavLink, Route, Routes, Link } from "react-router-dom";
import { lazy } from "react";
import { useView, useAction } from "@/lib/api";
import { initial, update } from "@/stores";
import Orders from "@/features/orders";
import Management from "./Management";
import Inventory from "@/features/inventory";
const Reports = lazy(() => import("@/features/reports"));
const links = [
  "",
  "products",
  "categories",
  "orders",
  "customers",
  "inventory",
  "promotions",
  "reports",
  "settings",
];
const labels = [
  "Tổng quan",
  "Sản phẩm",
  "Danh mục",
  "Đơn hàng",
  "Khách hàng",
  "Kho hàng",
  "Khuyến mãi",
  "Báo cáo",
  "Cài đặt",
];
function Settings() {
  const action = useAction();
  return (
    <div className="panel stack">
      <h1>Cài đặt bản thử nghiệm</h1>
      <label>
        Mô phỏng lỗi API
        <select
          defaultValue={localStorage.getItem("failure") || ""}
          onChange={(e) => {
            localStorage.setItem("failure", e.target.value);
            location.reload();
          }}
        >
          {[
            "",
            "400",
            "401",
            "403",
            "404",
            "409",
            "500",
            "timeout",
            "offline",
          ].map((v, i) => (
            <option key={i} value={v}>
              {i === 7
                ? "Quá thời gian"
                : i === 8
                  ? "Mất kết nối"
                  : v || "Bình thường"}
            </option>
          ))}
        </select>
      </label>
      <button
        onClick={() => {
          if (confirm("Khôi phục dữ liệu mẫu và xóa các thay đổi?"))
            action.mutate(
              { path: "reset" },
              {
                onSuccess: () => {
                  update(initial);
                  location.assign("/");
                },
              },
            );
        }}
      >
        Khôi phục dữ liệu mẫu
      </button>
    </div>
  );
}
export default function Admin() {
  const admin = useView().me?.role === "admin";
  return (
    <div className="admin">
      <aside className="panel">
        <h3>Quản lý bán hàng</h3>
        {links.map(
          (l, i) =>
            (admin || [3, 4, 5].includes(i)) && (
              <NavLink key={l} end={!l} to={"/admin" + (l ? "/" + l : "")}>
                {labels[i]}
              </NavLink>
            ),
        )}
        <Link to="/profile">Tài khoản</Link>
      </aside>
      <div className="min-w-0">
        <Routes>
          {admin && (
            <>
              <Route index element={<Reports />} />
              <Route path="reports" element={<Reports />} />
              <Route path="settings" element={<Settings />} />
            </>
          )}
          <Route path="orders/:id?" element={<Orders />} />
          <Route path="inventory" element={<Inventory />} />
          {[
            "customers",
            ...(admin ? ["products", "categories", "promotions"] : []),
          ].map((r) => (
            <Route
              key={r}
              path={r + "/:id?/:edit?"}
              element={
                <Management resource={r} title={labels[links.indexOf(r)]} />
              }
            />
          ))}
          <Route
            path="*"
            element={
              <Link to="/admin/orders">403 · Không có quyền truy cập</Link>
            }
          />
        </Routes>
      </div>
    </div>
  );
}
