import { z } from "zod";
export const checkout = z.object({
  name: z.string().trim().min(2, "Nhập họ tên"),
  phone: z.string().regex(/^0\d{9}$/, "Số điện thoại cần có 10 chữ số"),
  address: z.string().trim().min(6, "Nhập địa chỉ đầy đủ"),
  delivery: z.enum(["Tiêu chuẩn", "Nhanh"]),
  method: z.enum(["Khi nhận hàng", "Chuyển khoản mô phỏng"]),
  note: z.string().max(500),
});
