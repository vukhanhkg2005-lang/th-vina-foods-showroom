# HƯỚNG DẪN QUẢN LÝ SẢN PHẨM QUA GOOGLE SHEETS (KHÔNG CẦN ĐĂNG NHẬP ADMIN)

Với kiến trúc Hybrid của website **TH VINA FOODS**, bạn có thể **Thêm mới / Sửa thông số / Điền giá / Xóa hoặc Tạm ẩn** bất kỳ sản phẩm nào ngay trên Google Sheets (bằng máy tính hoặc điện thoại) mà không cần chạm vào code.

---

## Bước Thiết Lập Ban Đầu (Chỉ Làm 1 Lần Duy Nhất — 2 Phút)
1. Mở Google Drive cá nhân của bạn (`drive.google.com`).
2. Tải file mẫu **`exports/TH_VINA_FOODS_Catalog_Master.xlsx`** (đã tạo sẵn trong dự án gồm đầy đủ 12 danh mục & toàn bộ thiết bị) lên Google Drive.
3. Nhấp đúp mở file và chọn **Tệp (File) -> Lưu dưới dạng Google Trang tính (Save as Google Sheets)**.
4. Bấm nút **Chia sẻ (Share)** ở góc phải trên -> Đổi quyền truy cập chung thành **"Bất kỳ ai có đường liên kết đều có thể XEM" (Anyone with the link can Viewer)**.
   *(Lưu ý: Chỉ để quyền **Người xem / Viewer** — khách ngoài chỉ đọc được dữ liệu lên web, tuyệt đối không ai sửa hay xóa được file của bạn).*
5. Sao chép đoạn mã `SHEET_ID` nằm giữa `/d/` và `/edit` trên thanh địa chỉ trình duyệt:
   `https://docs.google.com/spreadsheets/d/`**`1AbCdEfGhIjKlMnOpQrStUvWxYz`**`/edit`
6. Điền mã đó vào biến `VITE_GOOGLE_SHEET_ID` trong file `.env` (hoặc trường `googleSheetId` trong `src/data/company.json`).

---

## Cách Thao Tác Hàng Ngày Trên Google Sheets

### 1. Thêm Sản Phẩm Mới
- Chèn thêm 1 dòng mới vào cuối Tab **`San_Pham`**.
- Điền các cột cơ bản: `id` (mã viết liền không dấu, VD `lo-nuong-moi-01`), `sku` (VD `YXD-120`), `name` (Tên máy), `category_id` (chọn 1 trong 12 mã danh mục có sẵn), `voltage` (`220V`, `380V` hoặc `220V/380V`), `power` (VD `6.6 kW`), `dimensions`, `specs_summary`.
- **Cách gắn ảnh máy mới:** Up ảnh chụp máy lên Google Drive -> Bấm Chia sẻ (*Ai có liên kết đều có thể xem*) -> Dán thẳng link Google Drive đó vào cột `image_url`. Web tự động biến thành ảnh hiển thị sắc nét!

### 2. Sửa Thông Số Hoặc Công Khai Giá Bán
- **Để chế độ "Liên hệ nhận báo giá":** Để trống cột `price` (hoặc ghi `Liên hệ`).
- **Muốn hiện giá bán cụ thể:** Gõ số tiền (ví dụ `12500000` hoặc `12.500.000 ₫` hoặc `15.000.000 - 18.500.000 ₫`) vào cột `price`. Ngay lập tức trên web sẽ đổi từ *"Liên hệ nhận báo giá"* sang giá bạn vừa nhập!

### 3. Xóa Hoặc Tạm Ẩn Sản Phẩm Hết Hàng
- **Tạm ẩn (khuyên dùng):** Đổi cột `status` từ `active` sang `hidden`. Máy sẽ ẩn khỏi web ngay nhưng bạn vẫn giữ lại dữ liệu để bật lại khi có hàng.
- **Xóa hẳn:** Xóa dòng đó trên Google Sheets (hoặc đổi `status` thành `deleted` đối với các máy có sẵn trong dữ liệu gốc).

### 4. Đổi Số Hotline / Zalo / Địa Chỉ Công Ty
- Chuyển sang Tab thứ 2 tên là **`Cau_Hinh_Cong_Ty`**.
- Sửa ô `hotline`, `zalo`, `email`, `address_hcm`, `address_hn` -> Toàn bộ các nút gọi điện, nút gửi báo giá Zalo và chân trang trên website tự động cập nhật theo sau vài giây!
