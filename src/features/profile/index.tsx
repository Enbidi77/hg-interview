import { Link } from "react-router-dom";
import { useAction, useView } from "@/lib/api";
import { notify } from "@/stores";
import { Button } from "@/components/ui";
export default function Profile() {
  const { me } = useView(),
    action = useAction();
  if (!me) return null;
  return (
    <div className="split">
      <form
        className="panel stack"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          action.mutate(
            {
              path: "profile",
              body: {
                ...Object.fromEntries(fd),
                addresses: String(fd.get("addresses"))
                  .split("\n")
                  .filter(Boolean),
                notify: fd.has("notify"),
              },
            },
            { onSuccess: () => notify("Đã lưu thông tin") },
          );
        }}
      >
        <h1>Tài khoản</h1>
        <label>
          Họ tên
          <input name="name" required defaultValue={me.name} />
        </label>
        <label>
          Điện thoại
          <input
            name="phone"
            pattern="0[0-9]{9}"
            required
            defaultValue={me.phone}
          />
        </label>
        <label>
          Email
          <input name="email" type="email" required defaultValue={me.email} />
        </label>
        <label>
          Địa chỉ giao hàng (mỗi dòng một địa chỉ)
          <textarea
            rows={4}
            name="addresses"
            defaultValue={me.addresses.join("\n")}
          />
        </label>
        <label className="row">
          <input name="notify" type="checkbox" defaultChecked={me.notify} />
          Nhận thông báo
        </label>
        <Button disabled={action.isPending}>Lưu thay đổi</Button>
      </form>
      <div className="panel stack">
        {me.role !== "customer" && (
          <Link to="/admin/orders">Quản lý bán hàng</Link>
        )}
        <Link to="/favorites">Yêu thích</Link>
        <Link to="/orders">Lịch sử đơn hàng</Link>
      </div>
    </div>
  );
}
