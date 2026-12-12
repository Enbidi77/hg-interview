import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useAction, useView } from "@/lib/api";
import { checkout } from "./schema";
import { money } from "@/lib/rules";
import { useBill, Summary } from "@/features/cart";
import { Button } from "@/components/ui";
import { update } from "@/stores";
export default function CheckoutForm() {
  const { me } = useView(),
    nav = useNavigate(),
    action = useAction(),
    attempt = useRef({ payload: "", key: "" });
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<z.infer<typeof checkout>>({
    resolver: zodResolver(checkout),
    defaultValues: {
      name: me?.name,
      phone: me?.phone,
      address: me?.addresses[0],
      delivery: "Tiêu chuẩn",
      method: "Khi nhận hàng",
      note: "",
    },
  });
  const { items, bill, invalid, cart, code } = useBill(watch("delivery"));
  if (!items.length || invalid || (code && !bill.discount))
    return <Link to="/cart">Kiểm tra lại giỏ hàng và số lượng tồn kho</Link>;
  return (
    <form
      className="split"
      onSubmit={handleSubmit((values) => {
        if (action.isPending || !navigator.onLine) return;
        const body = { ...values, lines: items, total: bill.total, code },
          payload = JSON.stringify(body);
        if (attempt.current.payload !== payload)
          attempt.current = { payload, key: crypto.randomUUID() };
        action.mutate(
          { path: "orders", body: { ...body, key: attempt.current.key } },
          {
            onSuccess: (id) => {
              update({ cart: cart.filter((i) => !i.selected), code: "" });
              nav("/checkout/success/" + id, { replace: true });
            },
          },
        );
      })}
    >
      <div className="panel stack">
        <h1>Thông tin giao hàng</h1>
        <label>
          Họ tên
          <input {...register("name")} />
        </label>
        <label>
          Điện thoại
          <input {...register("phone")} />
        </label>
        <label>
          Địa chỉ
          <input list="addresses" {...register("address")} />
        </label>
        <datalist id="addresses">
          {me?.addresses.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </datalist>
        <label>
          Giao hàng
          <select {...register("delivery")}>
            <option>Tiêu chuẩn</option>
            <option>Nhanh</option>
          </select>
        </label>
        <label>
          Thanh toán
          <select {...register("method")}>
            <option>Khi nhận hàng</option>
            <option>Chuyển khoản mô phỏng</option>
          </select>
        </label>
        <label>
          Ghi chú
          <textarea {...register("note")} maxLength={500} />
        </label>
        {Object.values(errors).map((e) => (
          <p className="error" key={e.message}>
            {e.message}
          </p>
        ))}
      </div>
      <div className="panel stack">
        <h2>Kiểm tra đơn</h2>
        {items.map((i) => (
          <div key={i.id + i.unit} className="spread">
            {i.name} × {i.qty} {i.unit}
            <span>{money(i.price * i.qty)}</span>
          </div>
        ))}
        <Summary bill={bill} />
        {action.error && <p className="error">{action.error.message}</p>}
        <div className="actions">
          <Button
            className="w-full"
            disabled={action.isPending || !navigator.onLine}
          >
            {action.isPending
              ? "Đang đặt…"
              : action.error
                ? "Xác nhận và thử lại"
                : "Đặt hàng"}
          </Button>
        </div>
      </div>
    </form>
  );
}
