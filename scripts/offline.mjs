import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { preview } from "vite";
const server = await preview({ preview: { port: 4173, strictPort: true } });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.goto("http://localhost:4173/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.reload();
  await page
    .getByText(/Đang ngoại tuyến/)
    .first()
    .waitFor({ timeout: 6000 });
  assert.equal(
    await page.evaluate(async () => (await caches.keys()).length > 0),
    true,
  );
  console.log("Offline shell ready");
} finally {
  await browser.close();
  server.httpServer.close();
}
