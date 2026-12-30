# ARCHITECTURE — Kiến Trúc Dữ Liệu Hybrid & Vận Hành Không Cần Admin Login

## 1. Sơ Đồ Kiến Trúc Tổng Thể (Hybrid Baseline + Google Sheets Auto-Sync)

```mermaid
flowchart TD
    PDF["Catalog Gốc PDF (31 trang / 491MB)"] -->|"scripts/extract_catalog_assets.py"| IMG["public/images/products/*.webp (Ảnh sạch nét cao)"]
    PDF -->|"Chuẩn hóa dữ liệu gốc"| JSON["src/data/products.json & company.json (Dữ liệu gốc tại máy)"]
    JSON -->|"scripts/generate_sheets_template.py"| XLSX["exports/TH_VINA_FOODS_Catalog_Master.xlsx (Mẫu 2 Tab)"]
    XLSX -->|"Chủ doanh nghiệp upload 1 lần"| GS["Google Sheets Cá Nhân (Chế độ: Ai có link được XEM)"]

    JSON -->|"Hiển thị tức thì (<0.1s)"| APP["Website Showroom TH VINA FOODS"]
    GS -->|"Đồng bộ tự động ngầm (gviz JSON / CSV)"| APP
    GDRIVE["Ảnh mới trên Google Drive"] -->|"Tự động chuyển link chia sẻ -> ảnh trực tiếp"| APP
    STUDIO["Local Studio (Chỉ chạy trên localhost)"] -->|"Xuất JSON / Excel cập nhật gốc"| JSON
```

---

## 2. Cơ Chế Ưu Tiên & An Toàn Dữ Liệu (3 Lớp Bảo Vệ)
1. **Lớp 1 — Baseline JSON (`src/data/products.json` & `src/data/company.json`):**
   - Luôn đi kèm trong mã nguồn web. Ngay khi khách truy cập, giao diện hiện ra tức thì với toàn bộ 12 danh mục & ~70 thiết bị mà không phải chờ gọi API.
2. **Lớp 2 — LocalStorage Smart Cache (`stale-while-revalidate`):**
   - Lưu lại phiên bản đồng bộ thành công gần nhất từ Google Sheets để lần tải trang sau của khách đã mang dữ liệu mới ngay lập tức.
3. **Lớp 3 — Live Google Sheets Sync (`gviz/tq?tqx=out:json`):**
   - Khi `VITE_GOOGLE_SHEET_ID` (hoặc cấu hình trong `company.json`) được khai báo, trình duyệt tự động đọc dữ liệu mới nhất từ 2 tab `San_Pham` và `Cau_Hinh_Cong_Ty`.
   - **Quy tắc gộp thông minh:**
     - Dòng mới trên Sheets -> **Thêm sản phẩm mới** lên web.
     - Dòng sửa tên / thông số / điền giá -> **Cập nhật đè** lên sản phẩm cùng `id`/`sku`.
     - Dòng bị xóa khỏi Sheets hoặc cột `status` ghi `an` / `hidden` -> **Tự động ẩn/xóa** khỏi giao diện khách xem.
     - Nếu Google Sheets bị lỗi kết nối hoặc nhập thiếu cột bắt buộc -> Hệ thống bỏ qua dòng lỗi và giữ nguyên dữ liệu an toàn từ Lớp 1, **đảm bảo website không bao giờ bị trắng trang hay sập lỗi**.

---

## 3. Tự Động Xử Lý Hình Ảnh Khi Thêm Sản Phẩm Mới
- **Sản phẩm gốc từ Catalog:** Dùng đường dẫn nội bộ tốc độ cao `/images/products/<slug>.webp`.
- **Sản phẩm mới thêm qua Google Sheets:** Người quản lý chỉ cần tải ảnh chụp máy lên Google Drive (bật *"Bất kỳ ai có đường liên kết đều có thể xem"*) rồi dán nguyên đường link chia sẻ dạng:
  `https://drive.google.com/file/d/1aBcDeFgHiJkLmNoPqRsTuVwXyZ/view?usp=sharing`
  Bộ giải mã `resolveProductImageUrl()` của website sẽ tự động trích xuất `FILE_ID` và chuyển thành URL hiển thị ảnh tốc độ cao của Google CDN mà người dùng không cần cắt ghép link thủ công.

---

## 4. Xử Lý Giá Bán Linh Hoạt
Mỗi sản phẩm/biến thể có trường `price`:
- Nếu `price` để trống (`""` hoặc `null`) hoặc ghi `"Liên hệ"` -> Giao diện hiển thị nhãn **"Liên hệ nhận báo giá"** tinh tế kèm nút gửi mã máy qua Zalo.
- Nếu `price` điền số (ví dụ `14500000` hoặc `"14.500.000 - 18.000.000"`) -> Giao diện tự động định dạng sang tiền tệ Việt Nam (`14.500.000 ₫`) và cộng vào tổng dự toán trong *Khay Danh Sách Báo Giá*.
