# PROJECT BRIEF — Website Trưng Bày Thiết Bị Làm Bánh & Chế Biến Thực Phẩm TH VINA FOODS

## 1. Thông Tin Pháp Lý & Nhận Diện Thương Hiệu
- **Tên công ty:** CÔNG TY TNHH TH VINA FOODS
- **Tên giao dịch quốc tế:** TH VINA FOODS LTD., CO
- **Mã số thuế:** `0317851345`
- **Đại diện pháp luật:** Ông Nguyễn Chiến Thắng
- **Trụ sở chính (Miền Nam):** 145/10/17 TL13, Phường An Phú Đông, Quận 12, TP. Hồ Chí Minh
- **Văn phòng đại diện (Miền Bắc — MST `0317851345-001`):** Số 4, hẻm 475/20/77 đường Nguyễn Trãi, Tổ 16, Phường Hạ Đình, Quận Thanh Xuân, TP. Hà Nội
- **Hotline / Zalo mặc định:** `0917 133 702` *(có thể thay đổi tức thì qua Google Sheets tab `Cau_Hinh_Cong_Ty`)*

---

## 2. Mục Tiêu Kinh Doanh Của Website
1. **Showroom Số Hóa Cao Cấp:** Nâng tầm hình ảnh các dòng thiết bị làm bánh & chế biến thực phẩm bằng thép không gỉ (Inox 304) thoát khỏi kiểu trình bày đại trà của các trang điện máy truyền thống.
2. **Tra Cứu Thông Số & Báo Giá Nhanh Chóng:**
   - Mặc định hiển thị trạng thái **"Liên hệ nhận báo giá"** chuyên nghiệp cho từng mã máy và quy cách (số khay, dung tích lít, kích thước tủ, nguồn điện `220V` hoặc `380V`).
   - Hỗ trợ hiển thị **Giá niêm yết / Khoảng giá** tự động ngay khi doanh nghiệp điền giá vào bảng dữ liệu mà không cần sửa code.
3. **Tối Ưu Chuyển Đổi Liên Hệ (B2B & B2C):**
   - Khách mở tiệm bánh nhỏ, quán cafe, bếp khách sạn hoặc xưởng bánh mì công nghiệp có thể chọn lẻ 1 máy hoặc gom **Danh sách thiết bị cần mở tiệm** (hệ thống tự cộng tổng công suất điện `kW` để khách ước lượng hạ tầng điện mặt bằng) và gửi trọn bộ mã máy qua **Zalo / Hotline** chỉ với 1 chạm.
4. **Quản Trị Dễ Dàng Không Cần Đăng Nhập Admin:**
   - Kết hợp **Dữ liệu gốc chuẩn trên máy (`src/data/*.json`)** + **Đồng bộ tự động từ Google Sheets** để chủ doanh nghiệp thêm/sửa/xóa sản phẩm dễ như gõ bảng tính Excel.

---

## 3. Chân Dung Khách Hàng Mục Tiêu
| Nhóm khách hàng | Nhu cầu thực tế khi vào web | Tính năng phục vụ trực tiếp |
| :--- | :--- | :--- |
| **Chủ tiệm bánh mới mở / Tiệm bánh online & Cafe** | Tìm máy gọn nhẹ, bắt buộc dùng được **điện gia đình 220V**, muốn xem trọn bộ cơ bản (Lò 1–2 khay + Máy đánh trứng/kem + Tủ trưng bày nhỏ). | Bộ lọc 1 chạm `Điện gia đình 220V`, gợi ý Combo mở tiệm, nút hỏi giá nhanh qua Zalo. |
| **Xưởng bánh mì, bánh ngọt, bánh bao quy mô vừa & lớn** | Quan tâm năng suất mẻ nướng (Lò đối lưu 5–10 khay, Lò xoay 8–32 khay, Máy trộn/chia/vê/cán bột đồng bộ), điện công nghiệp `380V`. | Chế độ xem **Bảng thông số kỹ thuật đối chiếu nhanh**, tự tính tổng tải điện `kW` cả dây chuyền. |
| **Bộ phận thu mua Nhà hàng / Khách sạn / Chuỗi F&B** | Cần mã sản phẩm (`SKU`), kích thước chính xác (`ngang × sâu × cao mm`) để khớp bản vẽ bếp, pháp lý công ty rõ ràng để xuất hóa đơn VAT. | Hiển thị rõ Mã SKU font Monospace, thông tin pháp lý MST `0317851345` & 2 văn phòng Nam – Bắc minh bạch, xuất phiếu yêu cầu báo giá. |

---

## 4. Nguồn Cảm Hứng Thiết Kế Đã Duyệt
- **Thương hiệu quốc tế:**
  - [Devialet](https://www.devialet.com/en-eu/) — Ánh sáng studio tôn vinh kim loại và trình bày thông số kỹ thuật chuẩn xác.
  - [Polaroid](https://www.polaroid.com/en_vn) — Bảng màu sáng ấm giàu cảm xúc thực phẩm/thủ công, cân bằng lại độ lạnh của máy cơ khí.
  - [Work Louder](https://www.worklouder.cc/) — Các nút bấm chọn cấu hình mang cảm giác xúc giác vật lý (tactile pills) và tư duy ghép bộ (modular setup).
- **5 Mẫu chọn lọc từ [MotionSites.ai](https://motionsites.ai/):**
  - `Aperture` (Hero Flagship Switcher & Ngăn kéo thông số Slide-Over Spec Drawer)
  - `Sonu Studio` (Bento Grid bệ trưng bày màu Greige ấm & mã máy Monospace)
  - `Paris Bakery` (Sắc kem bột mì / nâu cacao nướng & dải chỉ số kỹ thuật cỡ lớn)
  - `Autoforge` (Chọn cấu hình theo tab chủ động, không ép cuộn)
  - `Cordex` (Thanh điều hướng kính mờ & công tắc chuyển chế độ *Showroom* / *Bảng tra cứu nhanh*)
