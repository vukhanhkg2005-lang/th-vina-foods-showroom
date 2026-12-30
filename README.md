# TH VINA FOODS — Digital Industrial Showroom & Interactive Catalog

Website trưng bày sản phẩm, thông số kỹ thuật và lập danh sách yêu cầu báo giá trực quan dành cho **CÔNG TY TNHH TH VINA FOODS** (*MST: `0317851345`*).

---

## Điểm Nổi Bật Của Dự Án
- **Thiết kế "Warm Industrial Craft" không đại trà:** Kết hợp ánh sáng cơ khí chuẩn xác (*Devialet*, *Aperture*, *Cordex*) cùng sắc kem ấm gần gũi ngành thực phẩm (*Polaroid*, *Paris Bakery*, *Sonu Studio*) và các nút tương tác vật lý (*Work Louder*).
- **70 Thiết bị · 12 Danh mục chuẩn hóa:** Lò nướng tầng/đối lưu, Lò xoay công nghiệp, Máy trộn bột, Máy đánh kem/trứng, Tủ trưng bày bánh kem lốc SECOP Đức, Tủ mát, Máy chia/vê/cán bột, Tủ hấp bánh bao và Thiết bị phụ trợ.
- **Quản trị Hybrid không cần trang đăng nhập Admin:**
  1. **Dữ liệu gốc tại máy (`src/data/*.json`):** Web hiển thị tức thì `<0.1s`, hoạt động bền bỉ ngay cả khi offline.
  2. **Đồng bộ trực tiếp Google Sheets:** Thêm / Sửa / Xóa / Ẩn-Hiện máy, bật giá bán hoặc đổi Hotline/Zalo từ xa chỉ bằng thao tác sửa file Excel Online (`exports/TH_VINA_FOODS_Catalog_Master.xlsx`).
  3. **Local Studio (`localhost`):** Công cụ chỉnh sửa trực quan chỉ mở trên máy phát triển.

---

## Tài Liệu Dự Án Chuẩn Doanh Nghiệp
- [`AGENTS.md`](./AGENTS.md) — Quy chuẩn kỹ thuật, cấu trúc mã nguồn & kỷ luật Motion 70/20/10.
- [`docs/BRIEF.md`](./docs/BRIEF.md) — Hồ sơ pháp lý doanh nghiệp, chân dung khách hàng & định vị sản phẩm.
- [`docs/PLAN.md`](./docs/PLAN.md) — Lộ trình triển khai 5 giai đoạn (Phase 1 – Phase 5).
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Kiến trúc dữ liệu Hybrid & bộ giải mã ảnh Google Drive.
- [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) — Bảng màu, Typography & thông số chuyển động.
- [`docs/GOOGLE_SHEETS_GUIDE.md`](./docs/GOOGLE_SHEETS_GUIDE.md) — Hướng dẫn liên kết và cập nhật sản phẩm qua Google Sheets trong 2 phút.

---

## Khởi Chạy Nhanh
```bash
# Cài đặt thư viện
npm install

# Chạy môi trường phát triển
npm run dev

# Kiểm tra TypeScript & Build Production
npm run build
```
