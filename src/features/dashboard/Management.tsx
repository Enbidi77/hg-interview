import {
  Link,
  useParams,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useView, useAction } from "@/lib/api";
import { money, available, day } from "@/lib/rules";
import { Button } from "@/components/ui";
import { Table } from "@/components/ui/Table";
import { Orders } from "@/features/orders";
import { notify } from "@/stores";
type Props = { resource: string; title: string };
export default function Management({ resource: r, title }: Props) {
  const { id } = useParams(),
    data = useView(),
    admin = data.me?.role === "admin",
    [q, set] = useSearchParams(),
    term = q.get("q") || "",
    action = useAction(),
    base = "/admin/" + r;
  if (id) return <Editor resource={r} title={title} />;
  const link = (id: string, name: string) => (
    <Link
      className="price"
      to={base + "/" + id + (r === "products" ? "/edit" : "")}
    >
      {name}
    </Link>
  );
  const match = (s: string) => s.toLowerCase().includes(term.toLowerCase());
  return (
    <div className="stack">
      <div className="spread flex-wrap">
        <h1>{title}</h1>
        {admin && (
          <Button asChild>
            <Link to={base + "/new"}>Thêm mới</Link>
          </Button>
        )}
      </div>
      <input
        placeholder="Tìm kiếm"
        value={term}
        onChange={(e) => set({ q: e.target.value }, { replace: true })}
      />
      {r === "products" ? (
        <Table
          head={["Sản phẩm", "SKU", "Giá bán", "Còn lại", "Trạng thái"]}
          rows={data.products
            .filter((p) => match(p.name + p.sku))
            .map((p) => [
              link(p.id, p.name),
              p.sku,
              money(p.price),
              available(p) + " " + p.unit,
              <button
                onClick={() =>
                  action.mutate({
                    path: r + "/" + p.id,
                    body: { ...p, active: !p.active },
                  })
                }
              >
                {p.active ? "Lưu trữ" : "Mở bán"}
              </button>,
            ])}
        />
      ) : r === "customers" ? (
        <Table
          head={["Khách hàng", "Số điện thoại", "Nhóm", "Đã mua"]}
          rows={data.customers
            .filter((c) => match(c.name + c.phone + c.email))
            .map((c) => [
              link(c.id, c.name),
              c.phone,
              c.group,
              money(
                data.orders
                  .filter((o) => o.status === 4 && o.user === c.id)
                  .reduce((s, o) => s + o.total - o.shipping, 0),
              ),
            ])}
        />
      ) : r === "categories" ? (
        <Table
          head={["Danh mục", "Số sản phẩm"]}
          rows={data.categories
            .filter((c) => match(c.name))
            .map((c) => [
              link(c.id, c.name),
              data.products.filter((p) => p.category === c.id).length,
            ])}
        />
      ) : (
        <Table
          head={["Mã", "Ưu đãi", "Hết hạn", "Lượt dùng", "Trạng thái"]}
          rows={data.promotions
            .filter((p) => match(p.code))
            .map((p) => [
              link(p.id, p.code),
              p.banner,
              p.end,
              p.used + "/" + p.limit,
              p.active ? "Bật" : "Tắt",
            ])}
        />
      )}
    </div>
  );
}
function Editor({ resource: r, title }: Props) {
  const { id } = useParams(),
    data = useView(),
    admin = data.me?.role === "admin",
    action = useAction(),
    nav = useNavigate(),
    fresh = id === "new",
    base = "/admin/" + r;
  const product = data.products.find((x) => x.id === id),
    customer = data.customers.find((x) => x.id === id),
    category = data.categories.find((x) => x.id === id),
    promo = data.promotions.find((x) => x.id === id);
  const source: Record<string, unknown> = {
    ...(r === "products"
      ? product
      : r === "customers"
        ? customer
        : r === "categories"
          ? category
          : promo),
  };
  function field(k: string, label: string, type = "text", fallback = "") {
    return (
      <label>
        {label}
        <input
          name={k}
          required
          type={type}
          min={type === "number" ? 0 : undefined}
          minLength={type === "password" ? 6 : undefined}
          defaultValue={String(source[k] ?? fallback)}
        />
      </label>
    );
  }
  function area(k: string, label: string, fallback: string) {
    return (
      <label>
        {label}
        <textarea required name={k} defaultValue={fallback} />
      </label>
    );
  }
  function toggle(k: string, label: string) {
    return (
      <label className="row">
        <input
          type="checkbox"
          name={k}
          defaultChecked={Boolean(source[k] ?? true)}
        />
        {label}
      </label>
    );
  }
  if (!fresh && !source.id) return <p>Không tìm thấy dữ liệu</p>;
  return (
    <div className="stack">
      <h1>
        {title} · {fresh ? "Thêm mới" : String(source.name || source.code)}
      </h1>
      <form
        className="panel stack"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget),
            body: Record<string, unknown> = Object.fromEntries(fd);
          for (const k of [
            "stock",
            "price",
            "cost",
            "discount",
            "min",
            "value",
            "limit",
          ])
            if (fd.has(k)) body[k] = Number(fd.get(k));
          for (const k of ["percent", "active", "notify"]) body[k] = fd.has(k);
          for (const k of ["images", "addresses"])
            if (fd.has(k))
              body[k] = String(fd.get(k)).split("\n").filter(Boolean);
          if (r === "products") {
            const unit = String(fd.get("unit"));
            const units: Record<string, number> = { [unit]: 1 };
            for (const pair of String(fd.get("units"))
              .split("\n")
              .filter(Boolean)) {
              const [k, v] = pair.split("=");
              if (!k || !(+v > 0))
                return notify("Nhập quy đổi theo mẫu bao=25");
              units[k.trim()] = Number(v);
            }
            body.units = units;
          }
          action.mutate(
            { path: r + (fresh ? "" : "/" + id), body },
            {
              onSuccess: () => {
                notify("Đã lưu");
                nav(base);
              },
            },
          );
        }}
      >
        <fieldset disabled={!admin} className="fields">
          {r !== "promotions" && field("name", "Tên")}
          {r === "categories" &&
            field("image", "Đường dẫn hình ảnh", "text", "/0.webp")}
          {r === "products" && (
            <>
              {field("sku", "SKU")}
              <label>
                Danh mục
                <select name="category" defaultValue={product?.category}>
                  {data.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              {field("origin", "Xuất xứ")}
              {field("price", "Giá bán", "number")}
              {field("cost", "Giá vốn", "number")}
              {field("discount", "Giảm (%)", "number", "0")}
              {field("unit", "Đơn vị gốc", "text", "kg")}
              {field("pack", "Đóng gói")}
              {fresh ? (
                field("stock", "Tồn kho", "number", "0")
              ) : (
                <Link to="/admin/inventory">
                  Điều chỉnh kho · {product?.stock} {product?.unit}
                </Link>
              )}
              {area("description", "Mô tả", product?.description || "")}
              {area(
                "images",
                "Đường dẫn ảnh, mỗi dòng một ảnh",
                product?.images.join("\n") || "/2.webp",
              )}
              <label>
                Quy đổi theo đơn vị gốc (mỗi dòng một đơn vị)
                <textarea
                  name="units"
                  placeholder="bao=25"
                  defaultValue={Object.entries(product?.units || {})
                    .filter(([k]) => k !== product?.unit)
                    .map(([k, v]) => k + "=" + v)
                    .join("\n")}
                />
              </label>
              {toggle("active", "Mở bán")}
            </>
          )}
          {r === "customers" && (
            <>
              {field("phone", "Điện thoại")}
              {field("email", "Email", "email")}
              {fresh && field("password", "Mật khẩu thử nghiệm", "password")}
              {area(
                "addresses",
                "Địa chỉ, mỗi dòng một địa chỉ",
                customer?.addresses.join("\n") || "",
              )}
              <label>
                Nhóm
                <select name="group" defaultValue={customer?.group}>
                  <option>Lẻ</option>
                  <option>Sỉ</option>
                  <option>Phân phối</option>
                </select>
              </label>
              {toggle("notify", "Nhận thông báo")}
            </>
          )}
          {r === "promotions" && (
            <>
              {field("code", "Mã")}
              {field("banner", "Nội dung biểu ngữ")}
              {field("start", "Bắt đầu", "date", day())}
              {field("end", "Kết thúc", "date", day())}
              {field("min", "Giá trị tối thiểu", "number", "0")}
              {field("limit", "Giới hạn sử dụng", "number", "100")}
              {field("value", "Mức giảm", "number")}
              {toggle("percent", "Tính theo % (bỏ chọn để giảm theo đồng)")}
              {toggle("active", "Kích hoạt")}
            </>
          )}
        </fieldset>
        <div className="row">
          {admin && <Button disabled={action.isPending}>Lưu</Button>}
          <Link to={base}>Quay lại</Link>
        </div>
      </form>
      {r === "customers" && !fresh && <Orders user={id} />}
    </div>
  );
}
