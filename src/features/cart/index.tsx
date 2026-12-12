import { Link } from "react-router-dom";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useView } from "@/lib/api";
import { available, money, quote, requirements, totals } from "@/lib/rules";
import { useStore, update, notify, type CartLine } from "@/stores";
import { Button, Quantity, Empty } from "@/components/ui";
import { Photo } from "@/features/products";
import type { Order } from "@/types";
export function useBill(delivery = "Tiêu chuẩn") {
  const { products, me, promotions } = useView(),
    { cart, code } = useStore();
  const lines = cart.filter((l) => l.selected);
  const items = quote(
    products,
    lines.filter((l) =>
      products.some((p) => p.active && p.id === l.id && p.units[l.unit]),
    ),
    me?.group || "Lẻ",
  );
  const bill = totals(items, code, promotions, delivery),
    needs = requirements(items);
  const invalid =
    items.length !== lines.length ||
    products.some((p) => (needs.get(p.id) || 0) > available(p));
  return { items, bill, invalid, code, cart };
}
export function Summary({
  bill,
}: {
  bill: Pick<Order, "subtotal" | "shipping" | "discount" | "total">;
}) {
  return (
    <div className="stack">
      <div className="spread">
        Tạm tính<span>{money(bill.subtotal)}</span>
      </div>
      <div className="spread">
        Giao hàng<span>{money(bill.shipping)}</span>
      </div>
      <div className="spread">
        Giảm giá<span>− {money(bill.discount)}</span>
      </div>
      <b className="spread">
        Tổng cộng<span className="price">{money(bill.total)}</span>
      </b>
    </div>
  );
}
export default function Cart() {
  const { products, promotions, me } = useView(),
    { bill, invalid, items, cart, code } = useBill(),
    [input, set] = useState(code);
  function edit(i: number, patch?: Partial<CartLine>) {
    update({
      cart: cart.flatMap((l, j) =>
        i === j ? (patch ? [{ ...l, ...patch }] : []) : [l],
      ),
    });
  }
  if (!cart.length)
    return (
      <Empty>
        Giỏ hàng trống · <Link to="/products">Mua sắm ngay</Link>
      </Empty>
    );
  return (
    <div className="split">
      <div className="stack">
        <h1>Giỏ hàng</h1>
        <label className="row">
          <input
            type="checkbox"
            checked={cart.every((i) => i.selected)}
            onChange={(e) =>
              update({
                cart: cart.map((i) => ({ ...i, selected: e.target.checked })),
              })
            }
          />
          Chọn tất cả
        </label>
        {cart.map((l, i) => {
          const p = products.find((p) => p.id === l.id),
            ready = p?.active && p.units[l.unit];
          return (
            <div className="panel row flex-wrap" key={l.id + l.unit}>
              <input
                aria-label="Chọn"
                type="checkbox"
                checked={l.selected}
                onChange={() => edit(i, { selected: !l.selected })}
              />
              {p && (
                <div className="w-16 rounded-xl overflow-hidden">
                  <Photo name={p.name} src={p.images[0]} />
                </div>
              )}
              <div className="flex-1">
                <b>
                  {p?.name || "Ngừng bán"} · {l.unit}
                </b>
                <p>
                  {ready
                    ? money(
                        quote(products, [l], me?.group || "Lẻ")[0].price *
                          l.qty,
                      )
                    : "Ngừng bán"}
                </p>
              </div>
              <Quantity value={l.qty} onChange={(qty) => edit(i, { qty })} />
              <button aria-label="Xóa" onClick={() => edit(i)}>
                <Trash2 />
              </button>
            </div>
          );
        })}
      </div>
      <div className="panel stack">
        <h2>Đơn hàng</h2>
        <div className="row">
          <input
            className="flex-1"
            value={input}
            onChange={(e) => set(e.target.value.toUpperCase())}
            placeholder="Mã giảm giá"
          />
          <button
            onClick={() => {
              if (input && !totals(items, input, promotions).discount)
                return notify("Mã không hợp lệ hoặc chưa đủ điều kiện");
              update({ code: input });
              notify(input ? "Đã áp dụng" : "Đã bỏ mã");
            }}
          >
            Áp dụng
          </button>
        </div>
        {code && (
          <button
            onClick={() => {
              set("");
              update({ code: "" });
            }}
          >
            Bỏ mã {code} ×
          </button>
        )}
        <Summary bill={bill} />
        {invalid && (
          <p className="error">
            Sản phẩm ngừng bán hoặc không đủ hàng. Vui lòng giảm số lượng.
          </p>
        )}
        {code && !bill.discount && (
          <p className="error">Mã không còn áp dụng được</p>
        )}
        {!invalid && items.length > 0 && (!code || bill.discount > 0) && (
          <div className="actions">
            <Button asChild className="w-full">
              <Link to="/checkout">Thanh toán</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
