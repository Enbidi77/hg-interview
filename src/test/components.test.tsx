// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import { cleanup, render, fireEvent, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { seed } from "@/mocks/data";
import { view } from "@/mocks/service";
import { ProductCard, Filters } from "@/features/products";
import Cart from "@/features/cart";
import Checkout from "@/features/checkout";
import { Badge } from "@/features/orders";
import { initial, update, useStore } from "@/stores";
const db = seed(),
  data = view(db, db.customers[0]);
vi.mock("@/lib/api", () => ({
  useView: () => data,
  useAction: () => ({ mutate: vi.fn() }),
}));
afterEach(() => {
  cleanup();
  update(initial);
});
it("adds the displayed product", () => {
  const v = render(
    <MemoryRouter>
      <ProductCard p={data.products[0]} />
    </MemoryRouter>,
  );
  fireEvent.click(v.getByLabelText(/Thêm/));
  expect(useStore.getState().cart[0].id).toBe("1");
});
it("recalculates selected cart", () => {
  update({ cart: [{ id: "1", qty: 1, unit: "kg", selected: true }] });
  render(
    <MemoryRouter>
      <Cart />
    </MemoryRouter>,
  );
  expect(screen.getByText("Thanh toán")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Chọn tất cả"));
  expect(screen.queryByText("Thanh toán")).toBeNull();
});
it("validates the phone at checkout", async () => {
  update({ cart: [{ id: "1", qty: 1, unit: "kg", selected: true }] });
  render(
    <MemoryRouter>
      <Checkout />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText("Điện thoại"), {
    target: { value: "1" },
  });
  fireEvent.click(screen.getByText("Đặt hàng"));
  expect(await screen.findByText(/10 chữ số/)).toBeTruthy();
});
it("applies availability filter", () => {
  const set = vi.fn();
  render(
    <MemoryRouter>
      <Filters params={new URLSearchParams()} set={set} />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByLabelText("Còn hàng"));
  expect(set).toHaveBeenCalledWith("stock", "1");
});
it("labels order status", () => {
  render(<Badge status={4} />);
  expect(screen.getByText("Đã giao")).toBeTruthy();
});
