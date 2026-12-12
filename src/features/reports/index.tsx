import { useSearchParams, Link } from "react-router-dom";
import { subDays } from "date-fns";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useView } from "@/lib/api";
import { day, money } from "@/lib/rules";
import { report } from "./model";
import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui";
function download(rows: (string | number)[][]) {
  const csv = rows
    .map((r) =>
      r
        .map(
          (x) =>
            '"' +
            String(x)
              .replace(/^[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "hg.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function Reports() {
  const data = useView(),
    [q, set] = useSearchParams(),
    start = q.get("start") || day(subDays(new Date(), 29)),
    end = q.get("end") || day(),
    r = report(data, start, end, day());
  const stats = [
    ["Hôm nay", money(r.today)],
    ["Tháng này", money(r.month)],
    ["Tổng đơn", r.count],
    ["Chờ xác nhận", r.pending],
    ["Khách hàng", data.customers.length],
    ["Sắp hết hàng", r.low],
    ["So với kỳ trước", r.growth],
    ["Trung bình mỗi đơn", money(r.average)],
    ["Tiền hàng", money(r.gross)],
    ["Giảm giá", money(r.discount)],
    ["Phí giao hàng", money(r.shipping)],
    ["Doanh thu thuần", money(r.net)],
    ["Đã thu", money(r.collected)],
    ["Còn phải thu", money(r.outstanding)],
    ["Đã hủy", r.cancelled.length],
  ];
  const charts = [
    ["Theo ngày", r.daily],
    ["Theo tháng", r.monthly],
    ["Theo danh mục", r.categories],
    ["Bán chạy theo doanh thu", r.products],
    ["Trạng thái đơn", r.states],
    ["Khách hàng", r.customers],
  ] as const;
  return (
    <div className="stack">
      <h1>Báo cáo bán hàng</h1>
      <div className="row flex-wrap">
        {["start", "end"].map((k, i) => (
          <label key={k}>
            {i ? "Đến ngày" : "Từ ngày"}
            <input
              type="date"
              value={i ? end : start}
              onChange={(e) => {
                q.set(k, e.target.value);
                set(q);
              }}
            />
          </label>
        ))}
        <Button
          onClick={() =>
            download([
              ...stats,
              ...charts.flatMap(([title, values]) => [
                [title, "Giá trị", "Số lần"],
                ...values.map((b) => [b.name, b.value, b.count]),
              ]),
            ])
          }
        >
          Xuất CSV
        </Button>
      </div>
      <small>
        Doanh thu theo ngày đặt của đơn đã giao, không gồm phí giao hàng. Tiền
        thu theo ngày thanh toán. Chỉ số hôm nay, tháng này, khách hàng và kho
        không theo bộ lọc.
      </small>
      <div className="stats">
        {stats.map(([k, v]) => (
          <div className="panel" key={k}>
            <small>{k}</small>
            <h3>{v}</h3>
          </div>
        ))}
      </div>
      <div className="charts">
        {charts.map(([title, values], i) => (
          <div className="panel stack" key={title}>
            <h3>{title}</h3>
            {values.length ? (
              <ResponsiveContainer width="100%" height={205} minWidth={0}>
                <LineChartWrapper index={i} values={values} />
              </ResponsiveContainer>
            ) : (
              <p>Chưa có dữ liệu</p>
            )}
            <details>
              <summary>Xem chi tiết</summary>
              <Table
                head={[
                  "Tên",
                  i === 4 ? "Số đơn" : "Doanh thu",
                  i === 5 ? "Lần mua" : "Số lượt",
                ]}
                rows={values.map((v) => [
                  v.name,
                  i === 4 ? v.value : money(v.value),
                  v.count,
                ])}
              />
            </details>
          </div>
        ))}
      </div>
      <h2>Đơn đã hủy</h2>
      {r.cancelled.map((o) => (
        <Link key={o.id} to={"/admin/orders/" + o.id}>
          {o.id} · {o.name}
        </Link>
      ))}
    </div>
  );
}
function LineChartWrapper({
  index,
  values,
}: {
  index: number;
  values: { name: string; value: number }[];
}) {
  const Chart = index === 0 ? LineChart : BarChart;
  return (
    <Chart data={values.slice(0, index >= 3 ? 8 : undefined)}>
      <XAxis
        dataKey="name"
        fontSize={11}
        tickFormatter={(s) =>
          index ? String(s).slice(0, 10) : String(s).slice(5)
        }
      />
      <Tooltip contentStyle={{ color: "#17211b" }} />
      {index ? (
        <Bar
          isAnimationActive={
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches
          }
          animationDuration={300}
          dataKey="value"
          name={index === 4 ? "Đơn" : "Doanh thu"}
          fill="#16784a"
          radius={[6, 6, 0, 0]}
        />
      ) : (
        <Line
          isAnimationActive={
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches
          }
          animationDuration={300}
          dataKey="value"
          name="Doanh thu"
          stroke="#16784a"
          strokeWidth={3}
          dot={false}
        />
      )}
    </Chart>
  );
}
