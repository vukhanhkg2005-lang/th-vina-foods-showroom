# DESIGN SYSTEM — "Atelier Inox & Nhiệt" (Anti-AI-Slop Industrial Flagship)

Hệ thống thiết kế chuyên biệt cho **CÔNG TY TNHH TH VINA FOODS**, loại bỏ hoàn toàn các khuôn mẫu web đại trà (thẻ trắng bo góc đồng loạt, ảnh sản phẩm đóng khung nền lệch màu) và chắt lọc tinh hoa từ **Devialet**, **Aperture**, **Sonu Studio**, **Cordex**, **Polaroid** và **Work Louder**.

---

## 1. Quy Tắc Hình Ảnh Tối Thượng: 100% Frameless Transparent Cutout
- **Cấm đóng khung nền quanh ảnh sản phẩm:** Toàn bộ 70 ảnh thiết bị và 12 ảnh danh mục được tách nền trong suốt `RGBA WebP` bằng pipeline Hybrid (`IS-Net 1024px` + `Color Decontamination` + `Border-Connected Stainless Protection`).
- **Cắt sát biên dạng thực (Tight Silhouette Crop):** Cắt bỏ toàn bộ khoảng trống dư quanh máy trước khi xuất file, giúp kích thước hiển thị thực tế của thiết bị phóng lớn gấp **2 – 2.5 lần**.
- **Đồng nhất mặt nền tuyệt đối:** Dù máy có dáng cao đứng (tủ mát, lò xoay) hay dáng ngang rộng (máy cán bột, lò tầng), máy luôn đặt trực tiếp lên mặt màu nền liên tục của phân khu (`#0D0E10` ở sân khấu Hero, `#E6E0D4` ở sàn trưng bày ngang, `#EFEAE1` ở lưới kiến trúc 12 phân khu), chỉ neo bằng bóng tiếp đất vật lý (`drop-shadow` + `radial floor contact ellipse`).

---

## 2. Bảng Màu Kiến Trúc (Architectural Palette)

| Token | Mã Hex | Vai trò sử dụng |
| :--- | :--- | :--- |
| `--color-forge` | `#0D0E10` | Sân khấu Hero tràn viền (`100vw`) và Footer pháp lý 2 miền |
| `--color-canvas` | `#EFEAE1` | Nền đá ấm chủ đạo cho khu vực thông số & ma trận 12 phân khu |
| `--color-canvas-deep` | `#E6E0D4` | Mặt sàn trưng bày ngang liên hoàn (Showroom Floor Plinth) |
| `--color-ink` | `#141416` | Chữ tiêu đề & thông số chính (tương phản chuẩn AAA) |
| `--color-muted` | `#5A564F` | Mô tả kỹ thuật phụ |
| `--color-amber` | `#D95D24` | Sắc cam thanh nhiệt lò nướng cho điểm nhấn tương tác & CTA Báo Giá |
| `--color-hairline` | `#D4CDC0` | Đường kẻ kiến trúc mảnh `1px` phân chia bố cục thay cho thẻ hộp |

---

## 3. Hệ Thống Typography Công Nghiệp
- **Industrial Display (`--font-condensed`):** `Barlow Condensed` (`700`, `800`, hỗ trợ đầy đủ dấu tiếng Việt) — Tạo cá tính cơ khí châu Âu mạnh mẽ, thoát hoàn toàn cảm giác mẫu SaaS phổ thông.
- **Editorial & UI (`--font-sans`):** `Be Vietnam Pro` (`400`, `500`, `600`, `700`) — Thân thiện, rõ nét cho người mua hàng ở mọi độ tuổi.
- **Technical Readout (`--font-mono`):** `JetBrains Mono` (`500`, `600` kèm `tabular-nums`) — Dùng cho Mã SKU, Điện áp, Công suất, Kích thước và Giá bán.

---

## 4. Hệ Thống 5 Lớp Motion Chủ Đích (60fps & Tôn Trọng `prefers-reduced-motion`)
1. **Thermal Scroll Filament:** Sợi chỉ nhiệt cam `2px` trên thanh Header phản hồi mượt tiến độ cuộn toàn trang (`useScroll` + `useSpring`).
2. **2.5D Mechanical Turntable Hero (*Aperture × Devialet*):**
   - Vòng chia độ cơ khí SVG `600px` xoay khớp góc `72°` theo từng mẫu máy chủ lực và xoay nhẹ theo thanh cuộn.
   - Chữ mã máy khổng lồ (`Ghost SKU`) ẩn phía sau thiết bị di chuyển ngược chiều tinh tế (`counter-parallax`) với ảnh máy tách nền phía trước và nguồn sáng spotlight bám theo con trỏ.
   - Hỗ trợ kéo/vuốt trực tiếp (`drag="x"`) trên sân khấu máy hoặc chọn từ dock 5 thiết bị tách nền bên dưới.
3. **Tactile Beveled Hardware Keycaps & Rolling Digits (*Work Louder*):** Nút bấm chọn biến thể có gờ nổi vật lý `3px` lún xuống khi nhấn, đồng thời các ô Mã SKU / Công suất / Điện áp trượt cuộn số dọc (`popLayout`).
4. **Scroll-Velocity Kinetic Ribbon (*Cordex*):** Dải băng thông số kỹ thuật tự động tăng tốc và đảo chiều mượt mà theo vận tốc cuộn chuột thực tế (`useVelocity`).
5. **Physical Machine Levitation & Viewport Telemetry (*Sonu Studio × Paris Bakery*):** Khi cuộn tới khu vực chỉ số, các con số (`0–300°C`, `-30%`, `304`, `70`) tự động đếm tăng dần kèm thanh đo nhiệt; khi rê chuột vào thiết bị trên sàn trưng bày, thân máy nổi nhẹ `-10px` trong khi bóng đổ dưới chân co giãn chân thực.
