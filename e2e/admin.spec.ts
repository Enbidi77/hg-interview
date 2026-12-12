import { test, expect } from "@playwright/test";
test("admin changes survive refresh", async ({ page }) => {
  const click = (text: string) =>
    page.getByText(text, { exact: true }).first().click();
  await page.goto("/login");
  await click("Quản trị viên");
  await expect(page.getByText("Tổng quan", { exact: true })).toBeVisible();
  await click("Sản phẩm");
  await click("Gạo thơm ST25");
  await page.locator("[name=price]").fill("39000");
  await click("Lưu");
  await expect(page).toHaveURL(/admin\/products$/);
  await page.reload();
  await click("Gạo thơm ST25");
  await expect(page.locator("[name=price]")).toHaveValue("39000");
  await click("Danh mục");
  await click("Thêm mới");
  await page.locator("[name=name]").fill("Rau vườn");
  await click("Lưu");
  await expect(page.getByText("Rau vườn")).toBeVisible();
  await click("Khuyến mãi");
  await click("HG10");
  await page.locator("[name=value]").fill("15");
  await click("Lưu");
  await expect(page).toHaveURL(/admin\/promotions$/);
  await click("HG10");
  await expect(page.locator("[name=value]")).toHaveValue("15");
  await click("Kho hàng");
  await page.locator("[name=qty]").fill("7");
  await page.locator("[name=note]").fill("Bổ sung hàng");
  await click("Điều chỉnh");
  await expect(page.getByText(/Tồn 257 ·/)).toBeVisible();
  await click("Khách hàng");
  await click("Nguyễn Minh Duy");
  await page.locator("[name=group]").selectOption("Sỉ");
  await click("Lưu");
  await expect(page).toHaveURL(/admin\/customers$/);
  await click("Nguyễn Minh Duy");
  await expect(page.locator("[name=group]")).toHaveValue("Sỉ");
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
});
