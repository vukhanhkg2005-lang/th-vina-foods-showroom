# AGENTS.md — Sổ Tay Kỹ Thuật & Quy Chuẩn Dự Án (TH VINA FOODS)

Tài liệu này là nguồn tham chiếu bắt buộc cho mọi AI Agent và lập trình viên khi làm việc trong repository `th-vina-foods-showroom`.

---

## 1. Bối Cảnh & Mục Tiêu Cốt Lõi
- **Chủ sở hữu thương hiệu:** **CÔNG TY TNHH TH VINA FOODS** (*TH VINA FOODS LTD., CO*) — MST: `0317851345`.
- **Sản phẩm:** 12 danh mục (~70 thiết bị) máy móc làm bánh & chế biến thực phẩm công nghiệp (Lò nướng tầng/đối lưu, Lò xoay, Máy trộn bột, Máy đánh kem/trứng, Tủ trưng bày bánh kem SECOP Đức, Tủ mát, Máy chia/vê/cán bột, Tủ hấp bánh bao, Thiết bị phụ kiện chế biến).
- **Mô hình hoạt động:** **Digital Industrial Showroom & Interactive Quote Platform** — **KHÔNG** có giỏ hàng thanh toán trực tuyến (checkout/payment gateway). Tất cả mức giá mặc định hiển thị **"Liên hệ nhận báo giá"** (nhưng hệ thống hỗ trợ tự động chuyển sang hiển thị Giá tiền ngay khi chủ doanh nghiệp điền số vào cột `price` trên Google Sheets hoặc `products.json`).
- **Quản trị không cần đăng nhập Admin:** Kiến trúc **Hybrid Data**:
  1. Lớp dữ liệu chuẩn gốc tại máy (`src/data/products.json`, `src/data/categories.json`, `src/data/company.json`) giúp tải trang tức thì `<100ms` và hoạt động bền bỉ 100% kể cả khi mất kết nối ngoài.
  2. Lớp đồng bộ trực tiếp từ **Google Sheets** (chế độ chỉ-đọc `gviz/tq` hoặc CSV) giúp chủ doanh nghiệp Thêm / Sửa / Xóa / Ẩn-Hiện sản phẩm và đổi Hotline/Zalo từ bất kỳ đâu mà không cần trang đăng nhập Admin hay Backend Database.
  3. Chế độ **Local Catalog Studio** (chỉ mở khi chạy `localhost` trong môi trường `import.meta.env.DEV`) hỗ trợ chỉnh sửa trực quan và xuất file JSON/Excel mới.

---

## 2. Cấu Trúc Thư Mục Doanh Nghiệp
```text
th-vina-foods-showroom/
├── AGENTS.md                       # Quy chuẩn dành cho AI Agent & Developer
├── README.md                       # Hướng dẫn cài đặt, vận hành & kết nối Google Sheets
├── docs/
│   ├── BRIEF.md                    # Bản mô tả yêu cầu kinh doanh & pháp lý doanh nghiệp
│   ├── PLAN.md                     # Lộ trình triển khai 5 bước (5 Phases) & trạng thái
│   ├── ARCHITECTURE.md             # Kiến trúc Hybrid Data & luồng xử lý ảnh/báo giá
│   ├── DESIGN_SYSTEM.md            # Hệ thống thiết kế "Warm Industrial Craft" & Motion 70/20/10
│   └── GOOGLE_SHEETS_GUIDE.md      # Tài liệu hướng dẫn quản lý sản phẩm trên Google Sheets
├── scripts/                        # Công cụ Python xử lý tài nguyên PDF & sinh mẫu Excel/CSV
├── exports/                        # File Excel (.xlsx) & CSV mẫu để upload lên Google Sheets
├── public/images/
│   ├── categories/                 # Ảnh đại diện 12 danh mục sản phẩm (WebP)
│   └── products/                   # Ảnh studio từng thiết bị đã làm sạch nhận diện cũ (WebP)
└── src/
    ├── types/                      # Định nghĩa TypeScript interfaces nghiêm ngặt
    ├── data/                       # Dữ liệu JSON gốc chuẩn hóa (Baseline Single Source of Truth)
    ├── services/                   # Bộ đồng bộ Google Sheets, chuyển đổi link ảnh Google Drive, Cache
    ├── hooks/                      # Custom hooks (useCatalog, useQuoteTray, useReducedMotion)
    ├── components/
    │   ├── layout/                 # Navbar kính mờ (Cordex), Footer 2 miền Nam-Bắc, Floating Quote Bar
    │   ├── hero/                   # Hero Flagship Switcher (Aperture) & Telemetry Strip (Paris Bakery)
    │   ├── catalog/                # Bento Categories (Sonu Studio), Filter Bar (220V/380V), Quick Price Table
    │   ├── product/                # Slide-Over Spec Drawer (Aperture/Autoforge), Variant Tactile Pills
    │   ├── quote/                  # Khay Danh Sách Báo Giá (cộng tổng công suất kW & gửi Zalo 1 chạm)
    │   └── studio/                 # Local Studio Editor (chỉ hiển thị ở môi trường DEV localhost)
    └── utils/                      # Định dạng tiền tệ, tạo link Zalo kèm mã máy, chuẩn hóa tìm kiếm tiếng Việt
```

---

## 3. Quy Tắc Thiết Kế & Kỷ Luật Motion (Bắt Buộc Tuân Thủ)
1. **Không đại trà:** Tuyệt đối tránh giao diện web điện máy phổ thông (không banner khuyến mãi đỏ/vàng nhấp nháy, không lưới 5 cột chật chội, không nút chat rung lắc gây phiền).
2. **Phong cách "Warm Industrial Craft":** Kết hợp vẻ sắc sảo cơ khí Inox của **Devialet**, sự ấm áp gần gũi ngành thực phẩm của **Polaroid / Paris Bakery**, và nút bấm xúc giác module của **Work Louder / Aperture / Sonu Studio**.
3. **Tỷ lệ Motion 70 / 20 / 10:**
   - `70%` Bố cục tra cứu tĩnh, sạch, tương phản cao (`AAA`), cuộn tự nhiên không bị cản trở.
   - `20%` Micro-interactions thực dụng: trượt tab lọc (`layoutId`), chọn biến thể quy cách có độ nảy nhẹ, mở ngăn kéo thông số (`Slide-Over Drawer`) giữ nguyên vị trí cuộn.
   - `10%` Điểm nhấn Hero Flagship Switcher & cuộn mượt `Lenis` nhẹ nhàng (tôn trọng `prefers-reduced-motion`).
4. **Cấm tuyệt đối:**
   - Không dùng `custom cursor` thay đổi con trỏ chuột mặc định.
   - Không khóa thanh cuộn (`scroll-jacking`) trong khu vực danh sách 12 danh mục sản phẩm.
   - Không để lọt bất kỳ thông tin thương hiệu cũ nào từ file PDF gốc (*Xuân Thực*, `lonuongxuanthuc.com`, `0983022647`) lên giao diện hoặc hình ảnh của **TH VINA FOODS**.

---

## 4. Quy Trình Làm Việc Theo Từng Bước (Step-by-Step Delivery)
- Dự án được chia thành **5 Bước (Phases)** rõ ràng trong `docs/PLAN.md`.
- **Nguyên tắc bàn giao:** Thực hiện dứt điểm từng bước, kiểm tra lỗi (`typecheck` / `build` / kiểm chứng dữ liệu), commit lên Git và cung cấp **Prompt bước tiếp theo** ở cuối báo cáo để chủ dự án duyệt trước khi sang bước mới.
