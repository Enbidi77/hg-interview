import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { rmSync } from "node:fs";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd());
  const mocks =
    env.VITE_ENABLE_MOCKS === "true" ||
    (command === "serve" && env.VITE_ENABLE_MOCKS !== "false");
  return {
    plugins: [
      react(),
      tailwind(),
      !mocks && {
        name: "exclude-mock-worker",
        writeBundle() {
          rmSync("dist/mockServiceWorker.js", { force: true });
        },
      },
      !mocks &&
        VitePWA({
          registerType: "autoUpdate",
          manifest: {
            name: "HG Nông Sản",
            short_name: "HG Nông Sản",
            lang: "vi",
            display: "standalone",
            start_url: "/",
            theme_color: "#16784a",
            background_color: "#f5f7f6",
            icons: [192, 512].map((n) => ({
              src: "/icon" + n + ".png",
              sizes: n + "x" + n,
              type: "image/png",
            })),
          },
          workbox: {
            globPatterns: ["**/*.{js,css,html,png,webp,svg}"],
            globIgnores: ["**/mockServiceWorker.js"],
            navigateFallback: "index.html",
            navigateFallbackDenylist: [/^\/api\//],
            cleanupOutdatedCaches: true,
          },
        }),
    ],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  };
});
