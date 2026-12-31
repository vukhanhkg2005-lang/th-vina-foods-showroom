# IMPLEMENTATION PLAN — Lộ Trình 5 Bước Triển Khai

Dự án được triển khai tuần tự theo từng bước (Phase-by-Phase) để kiểm soát chất lượng thiết kế, độ mượt motion và tính chính xác của dữ liệu.

---

## Bước 1: Khởi Tạo Dự Án Doanh Nghiệp & Pipeline Dữ Liệu / Hình Ảnh (`HOÀN THÀNH`)
- [x] Khởi tạo GitHub Repository (`th-vina-foods-showroom`) và clone về máy trạm.
- [x] Thiết lập cấu trúc thư mục chuẩn doanh nghiệp (`AGENTS.md`, `docs/BRIEF.md`, `docs/PLAN.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/GOOGLE_SHEETS_GUIDE.md`).
- [x] Viết & chạy script `scripts/extract_catalog_assets.py` trích xuất toàn bộ 70 ảnh thiết bị gốc độ phân giải cao và 12 ảnh đại diện danh mục từ `d:\CATALOG_XUAN_THUC[1]_1.pdf`, xử lý sạch tem/thương hiệu cũ và nén chuẩn `WebP`.
- [x] Chuẩn hóa 100% dữ liệu 12 danh mục & 70 thiết bị vào `src/data/categories.json`, `src/data/products.json`, `src/data/company.json` (mặc định giá: *"Liên hệ nhận báo giá"*).
- [x] Sinh file mẫu `exports/TH_VINA_FOODS_Catalog_Master.xlsx` (2 Tab: `San_Pham` & `Cau_Hinh_Cong_Ty`) cùng bản `.csv` để sẵn sàng liên kết Google Sheets.
- [x] Commit & Push hoàn chỉnh Bước 1 lên GitHub.

---

## Bước 2: Khởi Tạo Core Frontend, Design System & Tầng Đồng Bộ Hybrid (Local JSON + Google Sheets) (`HOÀN THÀNH`)
- [x] Khởi tạo Vite + React + TypeScript + Tailwind CSS + Motion (Framer Motion) + Lenis Smooth Scroll.
- [x] Cài đặt Design Tokens của phong cách **Warm Industrial Craft** (bảng màu Flour Cream `#F6F2EA`, Warm Plinth `#EAE4D9`, Charcoal Forge `#141416`, Oven Amber `#D95D24`; bộ font `Be Vietnam Pro` / `Plus Jakarta Sans` + `JetBrains Mono`).
- [x] Xây dựng tầng dịch vụ `src/services/sheetSync.ts` & hook `useCatalog`:
  - Đọc tức thì từ `src/data/*.json` (`0ms` chờ).
  - Tự động đồng bộ ngầm từ Google Sheets (hỗ trợ Thêm / Sửa / Xóa / Ẩn-Hiện sản phẩm, đổi giá, đổi Hotline/Zalo và tự động chuyển đổi link ảnh Google Drive sang link ảnh trực tiếp).
- [x] Xây dựng **Navbar kính mờ (kiểu Cordex)**, **Hero Flagship Switcher (kiểu Aperture)** và **Dải chỉ số kỹ thuật Oversized Telemetry (kiểu Paris Bakery)**.

---

## Bước 3: Danh Sách 70 Sản Phẩm Tương Tác (List Directory), Lọc 12 Nhóm / Điện Áp & Ngăn Kéo Chi Tiết (`HOÀN THÀNH`)
- [x] Thiết kế lại bộ nhận diện Logo **TH VINA FOODS** (`BrandLogo.tsx` & `favicon.svg`) hiện đại, trẻ trung, năng động.
- [x] Xử lý bảo toàn 100% phần thân giữa cho toàn bộ 70 ảnh sản phẩm riêng biệt (`repair_all_70_solid_cutouts.py`), triệt tiêu hoàn toàn lỗi thủng/đen giữa máy và đảm bảo mỗi máy dùng đúng ảnh riêng từ Catalog.
- [x] Thay thế bố cục phân khu tĩnh bằng **Danh sách 70 thiết bị tương tác dạng List (`CatalogListDirectory.tsx`)** kèm chuyển đổi *Dạng List* / *2 Cột lớn*.
- [x] Xây dựng thanh lọc dính (Sticky Filter Bar): lọc trực tiếp 12 nhóm thiết bị, tìm kiếm tiếng Việt không dấu và lọc nguồn điện (`Điện gia đình 220V`, `Điện công nghiệp 380V`, `Dùng Gas LPG`).
- [x] Xây dựng **Slide-Over Product Detail Drawer (`ProductDetailDrawer.tsx`)**: bấm chọn bất kỳ 1 trong 70 sản phẩm đều mở ngay ngăn kéo thông số đầy đủ, chọn quy cách biến thể, nút tiến/lùi giữa 70 máy và nhận báo giá Zalo 1 chạm.

---

## Bước 4: Khay Lập Danh Sách Báo Giá (Quote Builder), Gợi Ý Combo Mở Tiệm & Liên Hệ 1 Chạm (`HOÀN THÀNH`)
- [x] Xây dựng khu vực **Gợi ý 3 Combo Thiết Bị Mở Tiệm Tiêu Chuẩn (`ComboPresetsSection.tsx`)** (Tiệm bánh ngọt & Cafe 220V / Dây chuyền lò bánh mì 380V / Xưởng bánh bao & thực phẩm hấp — chọn 1 chạm nạp sẵn bộ máy vào danh sách báo giá).
- [x] Xây dựng **Khay Danh Sách Báo Giá (`useQuoteTray.ts`, `QuoteFloatingBar.tsx`, `QuoteBuilderDrawer.tsx`)**:
  - Cho phép bấm `+ Báo giá` ngay trên từng dòng của 70 sản phẩm, trên sân khấu Hero và trong Ngăn kéo Chi tiết máy.
  - Tự động cộng **Tổng công suất điện tiêu thụ (`kW`)** và chẩn đoán rõ hạ tầng điện mặt bằng (`100% Điện 220V`, cảnh báo tải cao `>= 12kW`, hoặc `Bắt buộc điện 3 pha 380V`).
  - Tự động cộng tổng dự toán (nếu sản phẩm có điền giá trên Google Sheets) hoặc tổng hợp danh sách mã SKU cần nhận báo giá chiết khấu.
- [x] Kết nối luồng xuất phiếu & liên hệ 1 chạm: **Gửi trọn bộ danh sách qua Zalo** (tự động chép phiếu chuẩn vào clipboard), **Xuất bản in A4 / Lưu PDF (`openPrintableQuoteSheet`)**, **Gửi Email (`mailto:`)** và sao chép phiếu nhanh.

---

## Bước 5: Chế Độ Local Studio (Quản Lý Trực Quan Trên Máy), Kiểm Định Hiệu Năng & Bàn Giao (`HOÀN THÀNH`)
- [x] Hoàn thiện **Local Catalog Studio (`LocalCatalogStudio.tsx` & Vite Dev Middleware)** (chỉ mở trên `localhost` không cần đăng nhập, tự động gỡ hoàn toàn khi build production): thêm/sửa/ẩn/xóa sản phẩm, tải ảnh từ máy tính hoặc link Google Drive, lưu thẳng vào `src/data/*.json` và xuất CSV chuẩn Google Sheets 1 chạm.
- [x] Tối ưu toàn diện SEO tiếng Việt, OpenGraph / Social Share preview, Schema.org JSON-LD cho **CÔNG TY TNHH TH VINA FOODS (MST `0317851345`)** và tuân thủ chuẩn Web Interface Guidelines (accessibility, keyboard navigation, native wheel scroll trong mọi Drawer/Modal, `prefers-reduced-motion`).
- [x] Hoàn thiện bộ tài liệu bàn giao vận hành song song (`README.md`, `docs/GOOGLE_SHEETS_GUIDE.md`, `docs/PLAN.md`) và đồng bộ toàn bộ mã nguồn lên GitHub.
