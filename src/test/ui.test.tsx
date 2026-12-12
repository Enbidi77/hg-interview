// @vitest-environment jsdom
import { test, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { Quantity } from "@/components/ui";
test("quantity", () => {
  const change = vi.fn();
  const view = render(<Quantity value={1} onChange={change} />);
  fireEvent.click(view.getByLabelText("Tăng"));
  expect(change).toHaveBeenCalledWith(2);
});
