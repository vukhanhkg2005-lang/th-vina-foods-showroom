# DESIGN SYSTEM — "Warm Industrial Craft"

Hệ thống thiết kế kết hợp sự chính xác của cơ khí Inox (**Devialet**, **Aperture**, **Cordex**) với hơi ấm gần gũi của ngành bánh & thực phẩm (**Polaroid**, **Paris Bakery**, **Sonu Studio**, **Work Louder**).

---

## 1. Bảng Màu Chuẩn (Color Tokens)

| Token | Mã Hex | Vai trò sử dụng | Cảm hứng gốc |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F6F2EA` | Nền trang chính màu kem bột mì sáng ấm, đọc lâu không mỏi mắt | *Polaroid / Paris Bakery* |
| `--bg-plinth` | `#EAE4D9` | Bệ đỡ hình ảnh thiết bị (làm nổi bật cả vỏ Inox bạc lẫn máy sơn trắng) | *Sonu Studio* |
| `--bg-surface` | `#FFFFFF` | Thẻ thông tin chi tiết, thanh công cụ nổi & ngăn kéo thông số | *Polaroid* |
| `--bg-forge` | `#141416` | Khối Hero kỹ thuật & bảng Telemetry tương phản cao | *Devialet / Aperture* |
| `--text-primary` | `#171719` | Chữ tiêu đề & tên thiết bị (tương phản > 14:1 trên nền sáng) | *Devialet* |
| `--text-secondary` | `#57544E` | Mô tả công năng & nhãn thông số phụ | *Sonu Studio* |
| `--accent-amber` | `#D95D24` | Màu nhấn chính (thanh nhiệt lò nướng / vỏ bánh vàng giòn) cho CTA Báo Giá | *Work Louder / Paris Bakery* |
| `--accent-amber-hover` | `#BF4D19` | Trạng thái nhấn / rê chuột của nút CTA chính | *Work Louder* |
| `--accent-steel` | `#2E343B` | Huy hiệu kỹ thuật (`Inox 304`, `380V 3 Pha`, `SECOP Đức`) | *Cordex* |
| `--border-hairline` | `#DDD6C8` | Đường kẻ chia ô kỹ thuật mảnh `1px` sắc nét | *Aperture / Paris Bakery* |

---

## 2. Hệ Thống Chữ (Typography — Hỗ Trợ Tiếng Việt Toàn Diện)
- **Display & Headings (`--font-display`):** `Plus Jakarta Sans` / `Be Vietnam Pro` (`600`, `700`) — Khỏe khoắn, dứt khoát, mang dáng dấp thiết kế công nghiệp châu Âu nhưng dấu tiếng Việt cân đối.
- **Body & UI (`--font-sans`):** `Be Vietnam Pro` (`400`, `500`) — Tối ưu khả năng đọc nhanh cho khách hàng ở mọi độ tuổi.
- **Technical Specs & SKU (`--font-mono`):** `JetBrains Mono` (`500`, `600`) — Áp dụng cho tất cả **Mã sản phẩm (`YXD-40C`, `NFC-8D`)**, **Công suất (`13.2 kW`)**, **Nhiệt độ (`0–300°C`)**, **Kích thước (`1220×782×1260 mm`)** và **Giá tiền** kèm `font-variant-numeric: tabular-nums` để các cột số thẳng hàng tuyệt đối.

---

## 3. Nguyên Tắc Kiểm Soát Motion (70 / 20 / 10 Rule)

### 10% Signature Storytelling Motion
- **Hero Mechanical Switcher:** Chuyển đổi mượt giữa các dòng thiết bị tiêu biểu theo đường cong giảm tốc cơ khí `cubic-bezier(0.16, 1, 0.3, 1)` (lấy cảm hứng từ vòng xoay *Aperture*).
- **Blur-Fade Entrance:** Khi mới mở trang, tiêu đề và máy chủ lực hiện lên nhẹ nhàng (`opacity 0 -> 1`, `translateY 14px -> 0`, `blur 4px -> 0` trong `650ms`).

### 20% Functional Micro-Interactions
- **Tactile Spec Pills:** Các nút lọc (`Tất cả`, `Điện 220V`, `Điện 380V`) và nút chọn biến thể khay/kích thước sử dụng shared-layout indicator trượt êm và phản hồi nhấn `scale(0.97)` trong `120ms` như phím bấm vật lý (*Work Louder*).
- **Slide-Over Spec Drawer:** Bấm vào thẻ máy sẽ mở ngăn kéo chi tiết bên phải trong `320ms`, nền sau làm mờ nhẹ `backdrop-blur-sm`, giữ nguyên vị trí danh sách phía dưới.
- **Quote Tray Counter:** Khi thêm máy vào danh sách hỏi giá, thanh tổng hợp bên dưới nảy nhẹ tinh tế và cuộn số tổng công suất `kW` theo thời gian thực.

### 70% Calm & Frictionless Browsing
- Cuộn trang tự nhiên, không khóa cuộn ở lưới sản phẩm, không thay đổi con trỏ chuột, tự động tắt hiệu ứng chuyển động khi thiết bị người dùng bật chế độ `prefers-reduced-motion`.
