import { test, expect } from "@playwright/test";
test("customer sale", async ({ page }) => {
  const click = (text: string) =>
    page.getByText(text, { exact: true }).first().click();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/login");
  await click("Khách hàng");
  await expect(page).toHaveURL(/profile$/);
  const avatar = page.getByRole("button", { name: "Menu tài khoản" });
  await avatar.click();
  await click("Giao diện tối");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await avatar.click();
  await click("Giao diện sáng");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await click("Trang chủ");
  await page.getByPlaceholder("Tìm kiếm nông sản...").fill("ST25");
  await expect(page).toHaveURL(/search/);
  await click("Gạo thơm ST25");
  await click("Thêm vào giỏ");
  await page.getByLabel("Giỏ hàng").click();
  await page.reload();
  await click("Thanh toán");
  await click("Đặt hàng");
  await expect(page.getByText("Đặt hàng thành công!")).toBeVisible();
  await click("Lịch sử đơn hàng");
  await expect(page.getByText("HG1201")).toBeVisible();
  await avatar.click();
  await click("Đăng xuất");
  await click("Nhân viên");
  await click("HG1201");
  await click("Xác nhận đơn");
  await expect(page.getByText("Xử lý đơn")).toBeVisible();
  await click("Kho hàng");
  await page.getByLabel("Sản phẩm", { exact: true }).selectOption("3");
  await expect(
    page.getByText(/Tồn 264 · Đã giữ 1 · Có thể bán 263/),
  ).toBeVisible();
  await click("Đơn hàng");
  await click("HG1201");
  await click("Xử lý đơn");
  await click("Giao hàng");
  await click("Hoàn tất giao hàng");
  await expect(page.getByText(/Đã thanh toán/)).toBeVisible();
  await avatar.click();
  await click("Đăng xuất");
  await click("Quản trị viên");
  await expect(page.getByText("Doanh thu thuần")).toBeVisible();
  await expect(
    page.locator(".stats").getByText("61", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".recharts-surface").first()).toBeVisible();
  expect(errors).toEqual([]);
});
