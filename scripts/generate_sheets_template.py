"""
generate_sheets_template.py
---------------------------
Sinh bộ file mẫu Excel (.xlsx 2 Tab định dạng chuẩn doanh nghiệp) và CSV từ
dữ liệu gốc src/data/products.json & src/data/company.json để chủ doanh nghiệp
upload lên Google Sheets quản lý Thêm / Sửa / Xóa / Giá sản phẩm không cần Admin login.
"""

import csv
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = REPO_ROOT / "src" / "data"
EXPORT_DIR = REPO_ROOT / "exports"
EXPORT_DIR.mkdir(parents=True, exist_ok=True)

PRODUCT_COLUMNS = [
    ("id", "Mã Định Danh (ID duy nhất)", 34),
    ("sku", "Mã Sản Phẩm (SKU)", 20),
    ("name", "Tên Thiết Bị Hiển Thị", 44),
    ("categoryId", "Mã Danh Mục (1 trong 12 nhóm)", 26),
    ("price", "Giá Bán (Để trống = Liên hệ báo giá)", 28),
    ("status", "Trạng Thái (active / hidden / deleted)", 24),
    ("featured", "Nổi Bật (TRUE / FALSE)", 18),
    ("voltage", "Nguồn Điện (220V / 380V / 220V/380V / Gas + 220V)", 24),
    ("powerKw", "Công Suất Số (kW - để cộng tải điện)", 20),
    ("powerLabel", "Nhãn Công Suất Hiển Thị", 22),
    ("dimensions", "Kích Thước (Ngang × Sâu × Cao)", 28),
    ("capacityLabel", "Năng Suất / Quy Cách Chính", 26),
    ("image", "Đường Dẫn Ảnh (hoặc Link Google Drive)", 42),
    ("highlights", "Điểm Nổi Bật (ngăn cách bằng dấu | )", 54),
    ("specsText", "Thông Số Chi Tiết (Tên: Giá trị | ...)", 64),
    ("useCases", "Nhóm Khách Hàng (cách dấu phẩy)", 32),
]

COMPANY_COLUMNS = [
    ("key", "Khóa Cấu Hình (Không sửa cột này)", 28),
    ("value", "Giá Trị Hiển Thị Trên Website (Sửa cột này)", 58),
    ("note", "Ghi Chú Hướng Dẫn", 46),
]


def main():
    products = json.loads((DATA_DIR / "products.json").read_text(encoding="utf-8"))
    company = json.loads((DATA_DIR / "company.json").read_text(encoding="utf-8"))

    wb = Workbook()
    # ---------------- TAB 1: San_Pham ----------------
    ws_prod = wb.active
    ws_prod.title = "San_Pham"

    header_fill = PatternFill("solid", fgColor="151517")
    sub_fill = PatternFill("solid", fgColor="EAE4D9")
    zebra_fill = PatternFill("solid", fgColor="FAF8F4")
    header_font = Font(name="Arial", size=10, bold=True, color="FFFFFF")
    sub_font = Font(name="Arial", size=9, italic=True, color="57544E")
    cell_font = Font(name="Arial", size=10, color="171719")
    thin_border = Border(
        bottom=Side(style="thin", color="DDD6C8"),
        right=Side(style="thin", color="EEE9DF"),
    )

    # Row 1: Machine-readable keys (used by Google Sheets gviz/CSV parser)
    # Row 2: Friendly Vietnamese descriptions (automatically skipped by parser if key=="id" check or row 1 header!)
    # Note: Keep Row 1 as exact field keys so CSV/gviz header row is 100% deterministic!
    for col_idx, (key, label, width) in enumerate(PRODUCT_COLUMNS, start=1):
        c1 = ws_prod.cell(row=1, column=col_idx, value=key)
        c1.fill = header_fill
        c1.font = header_font
        c1.alignment = Alignment(horizontal="left", vertical="center")

        c2 = ws_prod.cell(row=2, column=col_idx, value=label)
        c2.fill = sub_fill
        c2.font = sub_font
        c2.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)

        ws_prod.column_dimensions[get_column_letter(col_idx)].width = width

    ws_prod.row_dimensions[1].height = 24
    ws_prod.row_dimensions[2].height = 28
    ws_prod.freeze_panes = "D3"

    csv_prod_rows = [[col[0] for col in PRODUCT_COLUMNS]]

    for idx, p in enumerate(products, start=3):
        specs_str = " | ".join(f"{s['label']}: {s['value']}" for s in p.get("specs", []))
        highlights_str = " | ".join(p.get("highlights", []))
        use_cases_str = ", ".join(p.get("useCases", []))
        row_values = [
            p["id"],
            p["sku"],
            p["name"],
            p["categoryId"],
            "" if p.get("price") is None else str(p["price"]),
            p.get("status", "active"),
            "TRUE" if p.get("featured") else "FALSE",
            p.get("voltage", "220V"),
            p.get("powerKw", 0),
            p.get("powerLabel", ""),
            p.get("dimensions", ""),
            p.get("capacityLabel", ""),
            p.get("image", ""),
            highlights_str,
            specs_str,
            use_cases_str,
        ]
        csv_prod_rows.append(row_values)
        for col_idx, val in enumerate(row_values, start=1):
            cell = ws_prod.cell(row=idx, column=col_idx, value=val)
            cell.font = cell_font
            cell.border = thin_border
            if idx % 2 == 1:
                cell.fill = zebra_fill
            cell.alignment = Alignment(vertical="center", wrap_text=False)
        ws_prod.row_dimensions[idx].height = 22

    # ---------------- TAB 2: Cau_Hinh_Cong_Ty ----------------
    ws_comp = wb.create_sheet(title="Cau_Hinh_Cong_Ty")
    for col_idx, (key, label, width) in enumerate(COMPANY_COLUMNS, start=1):
        c1 = ws_comp.cell(row=1, column=col_idx, value=key)
        c1.fill = header_fill
        c1.font = header_font
        c2 = ws_comp.cell(row=2, column=col_idx, value=label)
        c2.fill = sub_fill
        c2.font = sub_font
        ws_comp.column_dimensions[get_column_letter(col_idx)].width = width
    ws_comp.row_dimensions[1].height = 24
    ws_comp.row_dimensions[2].height = 26
    ws_comp.freeze_panes = "A3"

    company_rows = [
        ("companyName", company["companyName"], "Tên pháp lý công ty"),
        ("internationalName", company["internationalName"], "Tên giao dịch quốc tế"),
        ("taxCode", company["taxCode"], "Mã số thuế doanh nghiệp"),
        ("hotline", company["hotline"], "Số điện thoại gọi nhanh (viết liền không cách)"),
        ("hotlineDisplay", company["hotlineDisplay"], "Số điện thoại hiển thị trên nút bấm"),
        ("zaloPhone", company["zaloPhone"], "Số Zalo nhận danh sách yêu cầu báo giá"),
        ("email", company["email"], "Email liên hệ báo giá B2B"),
        ("workingHours", company["workingHours"], "Khung giờ làm việc"),
        ("priceDefaultLabel", company["priceDefaultLabel"], "Nhãn hiển thị khi sản phẩm để trống giá"),
        ("addressHcm", company["offices"][0]["address"], "Địa chỉ Trụ sở chính TP.HCM"),
        ("addressHn", company["offices"][1]["address"], "Địa chỉ Văn phòng đại diện Hà Nội"),
    ]

    csv_comp_rows = [[col[0] for col in COMPANY_COLUMNS]]
    for idx, r in enumerate(company_rows, start=3):
        csv_comp_rows.append(list(r))
        for col_idx, val in enumerate(r, start=1):
            cell = ws_comp.cell(row=idx, column=col_idx, value=val)
            cell.font = cell_font
            cell.border = thin_border
            if idx % 2 == 1:
                cell.fill = zebra_fill
        ws_comp.row_dimensions[idx].height = 24

    xlsx_path = EXPORT_DIR / "TH_VINA_FOODS_Catalog_Master.xlsx"
    wb.save(xlsx_path)

    with open(EXPORT_DIR / "th_vina_foods_san_pham.csv", "w", encoding="utf-8-sig", newline="") as f:
        csv.writer(f).writerows(csv_prod_rows)

    with open(EXPORT_DIR / "th_vina_foods_cau_hinh_cong_ty.csv", "w", encoding="utf-8-sig", newline="") as f:
        csv.writer(f).writerows(csv_comp_rows)

    print(f"SUCCESS: Generated {xlsx_path.name} (2 Tabs, {len(products)} products) + CSV backups!")


if __name__ == "__main__":
    main()
