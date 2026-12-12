import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 2,
  testDir: "e2e",
  timeout: 65000,
  expect: { timeout: 8000 },
  use: {
    channel: "chrome",
    baseURL: "http://localhost:5173",
    actionTimeout: 7000,
  },
  projects: [375, 1280].map((width) => ({
    name: String(width),
    use: { viewport: { width, height: 850 } },
  })),
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:5173",
    reuseExistingServer: true,
  },
});
