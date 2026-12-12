import { chromium } from "@playwright/test";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage();
p.on("pageerror", console.error);
p.on("console", (m) => {
  if (["warning", "error"].includes(m.type()))
    console.log(m.text().slice(0, 180));
});
await p.goto("http://localhost:5173");
await p.waitForTimeout(2300);
console.log((await p.locator("body").innerText()).slice(0, 150));
for (const width of [1440, 1280, 1024, 768, 430, 375, 320]) {
  await p.setViewportSize({ width, height: 850 });
  await p.screenshot({ path: "test-results/" + width + ".png" });
  console.log(width, await p.locator("body").evaluate((e) => e.scrollWidth));
}
await b.close();
