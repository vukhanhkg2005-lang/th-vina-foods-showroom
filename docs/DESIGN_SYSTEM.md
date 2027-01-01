# DESIGN SYSTEM — Hệ 2: "French Patisserie Sky & Butter" (120fps GPU Edition)

Hệ thống thiết kế chuyên biệt cho **CÔNG TY TNHH TH VINA FOODS**, thay thế hoàn toàn tông công nghiệp đen-cam góc vuông nặng nề và các bảng màu be/cam đất đại trà bằng tinh thần **Tiệm Bánh Âu Sáng Thoáng (French Patisserie Daylight)** kết hợp hình học bo tròn viên thuốc mềm mại (`rounded-full` & `rounded-[28px]`).

---

## 1. Quy Tắc Hình Ảnh Tối Thượng: 100% Frameless Transparent Cutout
- **Cấm đóng khung nền quanh ảnh sản phẩm:** Toàn bộ 70 ảnh thiết bị riêng biệt và 12 ảnh danh mục được tách nền trong suốt `RGBA WebP` đặc ruột 100% (không thủng lỗ bề mặt inox/nhựa trắng).
- **Cắt sát biên dạng thực (Tight Silhouette Crop):** Cắt bỏ khoảng trống dư quanh máy trước khi xuất file để thiết bị hiển thị lớn, rõ từng chi tiết cơ khí.
- **Đồng nhất mặt nền tuyệt đối:** Máy luôn đứng trực tiếp trên mặt nền kem sữa đồng nhất của từng dòng/thẻ (`#FBF9F3` hoặc `#FFFFFF`), neo bằng bóng tiếp đất elip `radial-gradient` siêu nhẹ trên GPU (tuyệt đối không dùng `filter: drop-shadow` trên danh sách dài).

---

## 2. Bảng Màu Hệ 2 — "French Patisserie Sky & Butter"

| Token | Mã Hex | Vai trò sử dụng |
| :--- | :--- | :--- |
| `--color-canvas` | `#FBF9F3` | Nền Kem Sữa Sớm chủ đạo toàn trang (sáng, sạch, tôn chất liệu thép Inox 304) |
| `--color-canvas-soft` | `#F4EFE4` | Nền Giấy Nến ấm cho khu vực Combo mở tiệm & thanh công cụ chân Drawer |
| `--color-sky` | `#DCEAF8` | Xanh Trời Sớm cho thanh chọn công đoạn, thẻ thông số điện áp & nút phụ (`#1F4368` ink) |
| `--color-butter` | `#F2C96B` | Vàng Bơ Croissant cho nút hành động chính (`+ Báo giá`, `Gửi qua Zalo`, tab đang chọn) |
| `--color-espresso` | `#24160E` | Nâu Cà Phê Rang Đậm thay cho màu đen tuyền — dùng cho chữ chính, viên thuốc SKU, dải băng thông số & Footer |
| `--color-muted` | `#625246` | Chữ mô tả phụ giàu độ ấm, đạt tương phản đọc tốt |
| `--color-hairline` | `#E6DEC8` | Đường viền mảnh tự nhiên phân tách danh sách |

---

## 3. Hình Học Viên Thuốc & Bề Mặt Hữu Cơ (Organic Pill & Capsule Geometry)
- **Tất cả nút bấm, bộ lọc 12 nhóm máy, ô tìm kiếm, thẻ SKU/điện áp, thanh Header nổi và thanh Phiếu báo giá nổi:** Bo tròn viên thuốc `rounded-full`.
- **Bệ trưng bày máy trên Hero, thẻ Combo mở tiệm, thẻ thông số và Ngăn kéo chi tiết:** Bo cong mềm `rounded-3xl` đến `rounded-[32px]`.

---

## 4. Kiến Trúc Tối Ưu Tốc Độ Cuộn 120fps (Zero Scroll Bottlenecks)
1. **Native 120Hz Compositor Scrolling:** Không can thiệp sự kiện `wheel` bằng thư viện JS trên `window`, giữ độ phản hồi tức thì của luồng cuộn GPU gốc trên trình duyệt.
2. **Loại bỏ 100% Filter Rasterization khi cuộn:** Gỡ bỏ hoàn toàn lớp phủ nhiễu SVG `<feTurbulence>`, gỡ bỏ `filter: drop-shadow(...)` trên 70 ảnh `800×800`, và không đặt `backdrop-blur` trên thanh lọc danh mục dính (`sticky`) đè lên luồng ảnh sản phẩm.
3. **Browser Viewport Culling (`content-visibility: auto`):** Mỗi nhóm trong 12 nhóm thiết bị sử dụng `.catalog-group-cv` (`content-visibility: auto; contain-intrinsic-size: auto 520px;`) giúp trình duyệt bỏ qua tính toán layout/paint cho các nhóm ngoài khung nhìn.
4. **Pure CSS GPU Motion:** Dải băng chạy chữ (`@keyframes marqueeScroll` với `translate3d`) và hiệu ứng nâng máy khi rê chuột (`transition-transform`) chạy hoàn toàn trên GPU mà không tiêu tốn `requestAnimationFrame` JS khi cuộn trang.
