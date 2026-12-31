# TH VINA FOODS — Digital Industrial Showroom & Interactive Quote Platform

Website trưng bày 70+ thiết bị làm bánh & chế biến thực phẩm công nghiệp, tự động tính tải điện mặt bằng (`kW`) và lập phiếu yêu cầu báo giá dành cho **CÔNG TY TNHH TH VINA FOODS** (*MST: `0317851345`*).

---

## 1. Điểm Nổi Bật Của Hệ Thống
- **100% Ảnh Sản Phẩm Tách Nền Không Khung (Frameless Solid Cutouts):** Toàn bộ 70 thiết bị riêng biệt được trích xuất từ Catalog gốc, xử lý tách nền trong suốt `RGBA WebP` lấp kín vùng thân máy và cắt sát phóng lớn 2–2.5 lần trên mặt nền đồng nhất.
- **Phong Cách "Atelier Inox & Nhiệt" + 5 Lớp Motion Chủ Đích:**
  - Sân khấu **2.5D Mechanical Turntable Hero** tràn viền kèm vòng chia độ SVG xoay khớp góc, chữ `Ghost SKU` ẩn sau máy có chiều sâu parallax và phím cơ chọn quy cách.
  - Dải **Scroll-Velocity Kinetic Ribbon** phản hồi tốc độ lăn chuột thực tế & bộ đếm **Telemetry** tự động.
  - **Danh sách 70 thiết bị tương tác dạng List** (kèm chế độ *2 Cột lớn*), bộ lọc dính 12 nhóm máy, lọc điện áp `220V / 380V / Gas` và tìm kiếm tiếng Việt không dấu.
- **Công Cụ Lập Phiếu Báo Giá & Phân Tích Hạ Tầng Điện (`kW`):**
  - Gợi ý **3 Combo Mở Tiệm 1 chạm** + nút **`+ Báo giá`** trên từng máy.
  - Tự động cộng tổng công suất tiêu thụ (`kW`), cảnh báo yêu cầu điện `1 pha 220V` hay `3 pha 380V`, xuất bản in **A4 / Lưu PDF**, gửi **Zalo** và **Email** trong 1 chạm.

---

## 2. Hai Cách Quản Lý Thêm / Sửa / Xóa Sản Phẩm (Không Cần Đăng Nhập Admin)

Dự án trang bị kiến trúc **Hybrid Data** kết hợp dữ liệu chuẩn trên máy (`src/data/*.json`) và đồng bộ đám mây qua **Google Sheets**:

### Cách A: Chỉnh sửa trực quan ngay trên máy tính cá nhân (`Local Catalog Studio`)
1. Mở dự án ở chế độ phát triển:
   ```bash
   npm run dev
   ```
2. Mở http://localhost:5173 -> Bấm nút **`Quản lý SP`** trên thanh Header góc phải.
3. Trong cửa sổ **Local Studio**, bạn có thể:
   - **Thêm sản phẩm mới**, chọn ảnh trực tiếp từ ổ cứng máy tính (tự động chép vào `public/images/products/`) hoặc dán link ảnh Google Drive.
   - **Sửa nhanh** tên máy, mã SKU, thông số, bật giá bán (hoặc bỏ trống để hiện *"Liên hệ nhận báo giá"*), đổi số Hotline/Zalo công ty.
   - **Tạm ẩn / Hiện lại / Xóa** sản phẩm.
   - Bấm **`Lưu thẳng vào mã nguồn máy`** để ghi trực tiếp xuống `src/data/products.json` & `src/data/company.json`, hoặc bấm **`Xuất CSV Google Sheets`** để cập nhật lên Sheets.
   *(Lưu ý bảo mật: Khi chạy `npm run build` để đưa web lên mạng cho khách xem, công cụ Local Studio tự động bị loại bỏ hoàn toàn khỏi gói mã nguồn công khai).*

### Cách B: Chỉnh sửa từ xa trên điện thoại / máy tính qua Google Sheets
1. Tải file mẫu có sẵn 70 thiết bị tại [`exports/TH_VINA_FOODS_Catalog_Master.xlsx`](./exports/TH_VINA_FOODS_Catalog_Master.xlsx) lên Google Drive -> Lưu dưới dạng **Google Trang tính (Google Sheets)**.
2. Bấm **Chia sẻ (Share)** -> Chọn **"Bất kỳ ai có liên kết đều có thể XEM" (Viewer)**.
3. Lấy mã `SHEET_ID` trên thanh địa chỉ điền vào biến `VITE_GOOGLE_SHEET_ID` trong file `.env` (hoặc ô `Google Sheet ID` trong Local Studio).
4. Từ đó về sau, mỗi khi bạn thêm dòng, sửa giá, đổi trạng thái `hidden` hoặc đổi số Zalo trên Google Sheets, website sẽ tự động cập nhật trực tiếp sau vài giây! Xem chi tiết tại [`docs/GOOGLE_SHEETS_GUIDE.md`](./docs/GOOGLE_SHEETS_GUIDE.md).

---

## 3. Cấu Trúc Tài Liệu Chuẩn Doanh Nghiệp
- [`AGENTS.md`](./AGENTS.md) — Quy chuẩn kiến trúc, cấu trúc thư mục & kỷ luật Motion.
- [`docs/BRIEF.md`](./docs/BRIEF.md) — Hồ sơ pháp lý **CÔNG TY TNHH TH VINA FOODS (MST `0317851345`)** & chân dung khách hàng.
- [`docs/PLAN.md`](./docs/PLAN.md) — Lộ trình 5 giai đoạn triển khai (Đã hoàn thành 5/5).
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Sơ đồ kiến trúc Hybrid Data & xử lý hình ảnh.
- [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) — Hệ thống màu sắc, Typography & đặc tả chuyển động.
- [`docs/GOOGLE_SHEETS_GUIDE.md`](./docs/GOOGLE_SHEETS_GUIDE.md) — Hướng dẫn vận hành Google Sheets không cần biết code.

---

## 4. Lệnh Chạy & Triển Khai Production (Vercel / Netlify / Cloudflare Pages)
```bash
# Cài đặt thư viện
npm install

# Chạy máy chủ phát triển (kèm Local Catalog Studio) at http://localhost:5173
npm run dev

# Kiểm tra kiểu dữ liệu TypeScript
npm run typecheck

# Đóng gói bản Production tĩnh siêu nhẹ ra thư mục dist/
npm run build
```
Khi deploy lên **Vercel**, **Netlify** hoặc **Cloudflare Pages**, chỉ cần kết nối với GitHub repo `vukhanhkg2005-lang/th-vina-foods-showroom` (Build Command: `npm run build`, Output Directory: `dist`, tùy chọn biến môi trường `VITE_GOOGLE_SHEET_ID`).
