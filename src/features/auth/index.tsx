import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAction } from "@/lib/api";
import { Button } from "@/components/ui";
import { notify, update } from "@/stores";
export default function Auth() {
  const { pathname, state } = useLocation(),
    login = pathname === "/login",
    signup = pathname === "/register",
    nav = useNavigate(),
    action = useAction();
  function submit(body: Record<string, unknown>) {
    action.mutate(
      {
        path: "auth" + (login ? "/login" : signup ? "/register" : "/forgot"),
        body,
      },
      {
        onSuccess: (token) => {
          if (login) {
            update({ token });
            nav(
              body.email === "admin@hg.vn"
                ? "/admin"
                : body.email === "staff@hg.vn"
                  ? "/admin/orders"
                  : state?.from || "/profile",
              { replace: true },
            );
          } else {
            notify(signup ? "Đã tạo tài khoản" : "Đã đổi mật khẩu");
            nav("/login");
          }
        },
      },
    );
  }
  return (
    <form
      className="panel stack max-w-md mx-auto"
      onSubmit={(e) => {
        e.preventDefault();
        submit({
          ...Object.fromEntries(new FormData(e.currentTarget)),
          addresses: [],
          notify: true,
        });
      }}
    >
      <h1>{login ? "Đăng nhập" : signup ? "Đăng ký" : "Đặt lại mật khẩu"}</h1>
      {signup && (
        <label>
          Họ tên
          <input name="name" required />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      {!login && (
        <label>
          Điện thoại
          <input name="phone" pattern="0[0-9]{9}" required />
        </label>
      )}
      <label>
        Mật khẩu{!signup && !login ? " mới" : ""}
        <input name="password" type="password" minLength={6} required />
      </label>
      <Button disabled={action.isPending}>Tiếp tục</Button>
      {login ? (
        <>
          <div className="spread">
            <Link to="/register">Đăng ký</Link>
            <Link to="/forgot-password">Quên mật khẩu?</Link>
          </div>
          <small>Dùng thử với dữ liệu giả lập</small>
          {["Khách hàng", "Nhân viên", "Quản trị viên"].map((label, i) => (
            <Button
              variant="outline"
              key={label}
              type="button"
              disabled={action.isPending}
              onClick={() =>
                submit({
                  email: ["duy", "staff", "admin"][i] + "@hg.vn",
                  password: "demo123",
                })
              }
            >
              {label}
            </Button>
          ))}
        </>
      ) : (
        <Link to="/login">Đăng nhập</Link>
      )}
    </form>
  );
}
