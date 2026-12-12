import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { View } from "@/types";
import { useStore, notify } from "@/stores";
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  timeout: 4500,
});
api.interceptors.request.use((c) => {
  if (!navigator.onLine) throw Error("Đang ngoại tuyến");
  c.headers.Authorization = "Bearer " + useStore.getState().token;
  return c;
});
api.interceptors.response.use(
  (r) => {
    if (typeof r.data !== "object" || r.data === null || !("data" in r.data))
      throw Error("Máy chủ chưa sẵn sàng");
    return r;
  },
  (e) =>
    Promise.reject(
      new Error(
        e.response?.data?.message ||
          (e.code === "ECONNABORTED"
            ? "Quá thời gian chờ"
            : "Không thể kết nối, vui lòng thử lại"),
      ),
    ),
);
const keys = { store: (token: string) => ["store", token] };
export function useData() {
  return useQuery({
    queryKey: keys.store(useStore((s) => s.token)),
    queryFn: async () => (await api.get<{ data: View }>("store")).data.data,
    staleTime: 30000,
  });
}
export function useView() {
  return useData().data!;
}
export function useAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ path, body = {} }: { path: string; body?: unknown }) =>
      (await api.post<{ data: string }>(path, body)).data.data,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["store"] });
    },
    onError: (e) => {
      notify(e.message);
      void qc.invalidateQueries({ queryKey: ["store"] });
    },
  });
}
