import { useStore, update, notify } from "@/stores";
import type { Line } from "@/types";
export function add(lines: Line[], buy = false) {
  const cart = useStore
    .getState()
    .cart.map((i) => ({ ...i, selected: buy ? false : i.selected }));
  for (const { id, qty, unit } of lines) {
    const old = cart.find((x) => x.id === id && x.unit === unit);
    if (old) {
      old.qty += qty;
      old.selected = true;
    } else cart.push({ id, qty, unit, selected: true });
  }
  update({ cart });
  notify("Đã thêm vào giỏ hàng");
}
