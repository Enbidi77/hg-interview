import { useState } from "react";
import { Button, Quantity, Empty, Sheet } from "@/components/ui";
import { Badge } from "@/features/orders";
import { useView } from "@/lib/api";
import { Grid } from "@/features/products";
export default function Preview() {
  const [n, set] = useState(1);
  return (
    <div className="stack">
      <h1>Thư viện giao diện</h1>
      <div className="row flex-wrap">
        <Button>Nút chính</Button>
        <Button disabled>Đã khóa</Button>
        <Sheet
          trigger={<Button variant="outline">Mở bảng</Button>}
          title="Tùy chọn"
        >
          <Quantity value={n} onChange={set} />
        </Sheet>
        {[0, 1, 2, 3, 4, 5].map((s) => (
          <Badge key={s} status={s} />
        ))}
      </div>
      <Empty>Không có kết quả</Empty>
      <Grid items={useView().products.slice(0, 4)} />
    </div>
  );
}
