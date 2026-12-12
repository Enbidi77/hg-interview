import {
  Link,
  useParams,
  useSearchParams,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAction, useView } from "@/lib/api";
import { money, next, paymentState } from "@/lib/rules";
import { statuses, type Order } from "@/types";
import { Button, Empty } from "@/components/ui";
import { Summary } from "@/features/cart";
import { add } from "@/features/cart/model";
export function Badge({ status }: { status: number }) {
  return <span className="pill px-3 py-1 text-sm">{statuses[status]}</span>;
}
export function Orders({ user }: { user?: string }) {
  const { orders, customers } = useView(),
    [q, set] = useSearchParams(),
    admin = useLocation().pathname.startsWith("/admin");
  function field(key: string) {
    return {
      value: q.get(key) || "",
      onChange: (e: { target: { value: string } }) => {
        q.set(key, e.target.value);
        set(q, { replace: true });
      },
    };
  }
  const items = orders.filter(
    (o) =>
      (!user || user === o.user) &&
      (!q.get("status") || q.get("status") === String(o.status)) &&
      (!q.get("user") || q.get("user") === o.user) &&
      (!q.get("date") || q.get("date") === o.date) &&
      (o.id + " " + o.name)
        .toLowerCase()
        .includes(field("q").value.toLowerCase()),
  );
  return (
    <div className="stack">
      <h1>Đơn hàng</h1>
      <div className="row flex-wrap">
        <select aria-label="Trạng thái" {...field("status")}>
          <option value="">Tất cả trạng thái</option>
          {statuses.map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
        {admin && (
          <>
            <input placeholder="Tìm đơn hàng" {...field("q")} />
            <input aria-label="Ngày đặt" type="date" {...field("date")} />
            {!user && (
              <select aria-label="Khách hàng" {...field("user")}>
                <option value="">Tất cả khách</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </>
        )}
      </div>
      {!items.length && <Empty>Chưa có đơn hàng</Empty>}
      {items.map((o) => (
        <Link
          className="panel spread flex-wrap"
          key={o.id}
          to={(admin ? "/admin" : "") + "/orders/" + o.id}
        >
          <b>{o.id}</b>
          <small>
            {o.date} · {o.name}
          </small>
          <Badge status={o.status} />
          <b>{money(o.total)}</b>
        </Link>
      ))}
    </div>
  );
}
function OrderDetail({ o }: { o: Order }) {
  const { payments } = useView(),
    action = useAction(),
    nav = useNavigate(),
    path = useLocation().pathname,
    admin = path.startsWith("/admin");
  return (
    <div className="stack">
      {path.startsWith("/checkout") && <h1>Đặt hàng thành công!</h1>}
      <div className="spread flex-wrap">
        <h2>Đơn hàng {o.id}</h2>
        <Badge status={o.status} />
      </div>
      <div className="split">
        <div className="panel stack">
          <h3>
            {o.name} · {o.phone}
          </h3>
          <p>
            {o.address} · {o.delivery}
          </p>
          <p>
            {o.method} · {paymentState(o, payments)}
          </p>
          {o.note}
          <hr />
          {o.items.map((i) => (
            <div key={i.id + i.unit} className="spread">
              {i.name} × {i.qty} {i.unit}
              <b>{money(i.qty * i.price)}</b>
            </div>
          ))}
          <Summary bill={o} />
        </div>
        <div className="panel stack">
          <h3>Hành trình đơn hàng</h3>
          {o.history.map((h) => (
            <p key={h.status}>
              ✓ {statuses[h.status]} · {h.date}
            </p>
          ))}
          {next[o.status]
            .filter((n) => admin || (o.status === 0 && n === 5))
            .map((n) => (
              <Button
                key={n}
                variant={n === 5 ? "outline" : "default"}
                disabled={action.isPending}
                onClick={() => {
                  if (n !== 5 || confirm("Hủy đơn hàng này?"))
                    action.mutate({
                      path:
                        "orders/" +
                        o.id +
                        "/" +
                        ["", "confirm", "process", "ship", "deliver", "cancel"][
                          n
                        ],
                    });
                }}
              >
                {
                  [
                    "",
                    "Xác nhận đơn",
                    "Xử lý đơn",
                    "Giao hàng",
                    "Hoàn tất giao hàng",
                    "Hủy đơn",
                  ][n]
                }
              </Button>
            ))}
          {admin ? (
            <button onClick={() => print()}>In đơn</button>
          ) : (
            <button
              onClick={() => {
                add(o.items);
                nav("/cart");
              }}
            >
              Mua lại
            </button>
          )}
          <Link to={admin ? "/admin/orders" : "/orders"}>Lịch sử đơn hàng</Link>
        </div>
      </div>
    </div>
  );
}
export default function OrderPage() {
  const { orders } = useView(),
    { id } = useParams(),
    o = orders.find((o) => o.id === id);
  return !id ? (
    <Orders />
  ) : o ? (
    <OrderDetail o={o} />
  ) : (
    <Empty>Không tìm thấy đơn</Empty>
  );
}
