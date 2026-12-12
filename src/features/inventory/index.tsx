import { useView, useAction } from "@/lib/api";
import { available } from "@/lib/rules";
import { useSearchParams } from "react-router-dom";
import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui";
import { notify } from "@/stores";
export default function Inventory() {
  const { products, movements, me } = useView(),
    [params, set] = useSearchParams(),
    p = products.find((p) => p.id === params.get("id")) || products[0],
    action = useAction();
  return (
    <div className="stack">
      <h1>Kho hàng</h1>
      <div className="panel stack">
        <select
          aria-label="Sản phẩm"
          value={p.id}
          onChange={(e) => set({ id: e.target.value })}
        >
          {products.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
        <b>
          Tồn {p.stock} · Đã giữ {p.reserved} · Có thể bán {available(p)}{" "}
          {p.unit}
        </b>
        {me?.role === "admin" && (
          <form
            key={p.id}
            className="row flex-wrap"
            onSubmit={(e) => {
              e.preventDefault();
              const f = e.currentTarget,
                fd = new FormData(f);
              action.mutate(
                {
                  path: "inventory/" + p.id,
                  body: {
                    ...Object.fromEntries(fd),
                    qty: Number(fd.get("qty")),
                  },
                },
                {
                  onSuccess: () => {
                    notify("Đã điều chỉnh");
                    f.reset();
                  },
                },
              );
            }}
          >
            <input
              name="qty"
              type="number"
              placeholder="Nhập (+) hoặc xuất (−)"
              required
            />
            <select name="unit" aria-label="Đơn vị">
              {Object.entries(p.units).map(([u, n]) => (
                <option key={u} value={u}>
                  {u} · {n} {p.unit}
                </option>
              ))}
            </select>
            <input name="note" placeholder="Lý do" required />
            <Button disabled={action.isPending}>Điều chỉnh</Button>
          </form>
        )}
        <details>
          <summary>Lịch sử biến động</summary>
          <Table
            head={["Ngày", "Tồn ±", "Giữ ±", "Ghi chú"]}
            rows={movements
              .filter((m) => m.id === p.id)
              .map((m) => [m.date, m.delta, m.reserved, m.note])}
          />
        </details>
      </div>
      <Table
        head={["Sản phẩm", "Tồn kho", "Đã giữ", "Có thể bán"]}
        rows={products.map((x) => [
          <button
            onClick={() => {
              set({ id: x.id });
              scrollTo(0, 0);
            }}
          >
            {x.name}
          </button>,
          x.stock,
          x.reserved,
          <span className={available(x) < 10 ? "error" : ""}>
            {available(x)} {x.unit} {available(x) < 10 ? "· Sắp hết" : ""}
          </span>,
        ])}
      />
    </div>
  );
}
