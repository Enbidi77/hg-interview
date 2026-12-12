import { setupWorker } from "msw/browser";
import { http, HttpResponse, delay } from "msw";
import { openDB } from "idb";
import { Problem } from "@/lib/rules";
import { seed } from "./data";
import { serve } from "./service";
import { ZodError } from "zod";
const storage = openDB("hg-v1", 1, {
  upgrade(db) {
    db.createObjectStore("demo");
  },
});
const base = import.meta.env.VITE_API_BASE_URL || "/api/v1";
const worker = setupWorker(
  http.all(base + "/*", async ({ request, params }) => {
    const failure = localStorage.getItem("failure");
    await delay(failure === "timeout" ? 6000 : 120 + Math.random() * 160);
    if (failure === "offline") return HttpResponse.error();
    if (failure)
      return HttpResponse.json(
        { message: "Lỗi mô phỏng " + failure },
        { status: failure === "timeout" ? 504 : Number(failure) },
      );
    try {
      const body = request.method === "GET" ? null : await request.json();
      const tx = (await storage).transaction("demo", "readwrite");
      const db = (await tx.store.get("data")) || seed();
      const data = serve(
        db,
        String(params[0]),
        request.headers.get("authorization")?.slice(7) || "",
        body,
      );
      await tx.store.put(db, "data");
      await tx.done;
      return HttpResponse.json({ data });
    } catch (e) {
      return HttpResponse.json(
        {
          message:
            e instanceof Problem
              ? e.message
              : e instanceof ZodError
                ? "Vui lòng kiểm tra các trường thông tin"
                : "Lỗi hệ thống",
        },
        {
          status:
            e instanceof Problem ? e.status : e instanceof ZodError ? 400 : 500,
        },
      );
    }
  }),
);
export const start = () =>
  worker.start({ onUnhandledFrame: "bypass", quiet: true });
