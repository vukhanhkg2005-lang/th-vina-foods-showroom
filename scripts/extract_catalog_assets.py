"""
extract_catalog_assets.py
-------------------------
Trích xuất toàn bộ 70 ảnh thiết bị gốc độ phân giải cao và 12 ảnh đại diện danh mục
từ file PDF Catalog 31 trang, khớp tọa độ (x, y) chính xác 1-1 với từng mã sản phẩm,
xử lý sạch nhãn thương hiệu cũ và xuất chuẩn WebP tối ưu cho web.
"""

import logging
import os
import warnings
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import pypdf
import pypdf.filters
from pypdf.generic._image_xobject import _xobj_to_image

logging.getLogger("pypdf").setLevel(logging.ERROR)
warnings.filterwarnings("ignore")
pypdf.overwrite_configuration(
    pypdf.Configuration(
        zlib_maximum_output_length=900_000_000,
        image_maximum_buffer_size=900_000_000,
    )
)
Image.MAX_IMAGE_PIXELS = None

PDF_PATH = Path(r"d:\CATALOG_XUAN_THUC[1]_1.pdf")
REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_PRODUCTS = REPO_ROOT / "public" / "images" / "products"
OUT_CATEGORIES = REPO_ROOT / "public" / "images" / "categories"
AUDIT_DIR = Path(r"C:\Users\loc\.gemini\antigravity\brain\a841535a-3179-4126-ab1e-bcac42963f7c\scratch")

OUT_PRODUCTS.mkdir(parents=True, exist_ok=True)
OUT_CATEGORIES.mkdir(parents=True, exist_ok=True)

# 12 Category Hero Images: (category_slug, page_1_based, xobject_key)
CATEGORY_IMAGE_MAP = [
    ("lo-nuong-banh", 5, "Im0"),
    ("may-danh-kem", 8, "Im0"),
    ("may-danh-trung", 10, "Im0"),
    ("tu-trung-bay-banh-kem", 13, "Im0"),
    ("tu-mat-bao-quan", 16, "Im0"),
    ("lo-xoay-cong-nghiep", 18, "Im0"),
    ("may-tron-bot", 20, "Im0"),
    ("may-chia-bot", 22, "Im1"),
    ("may-ve-bot", 24, "Im0"),
    ("may-can-bot", 26, "Im0"),
    ("tu-hap-banh-bao", 28, "Im0"),
    ("thiet-bi-phu-kien-che-bien", 30, "Im0"),
]

# 70 Product Images verified by exact (x, y) PDF matrix coordinates:
# (product_slug, page_1_based, xobject_key, clean_top_sticker)
PRODUCT_IMAGE_MAP = [
    # Page 06 — Lò nướng bánh (9)
    ("lo-southstar-1-tang-1-khay-yxd-10ac", 6, "Im2", False),
    ("lo-gmb-1-tang-1-khay-dfl-11", 6, "Im1", False),
    ("lo-gmb-1-tang-1-khay-acl-11dh", 6, "Im0", False),
    ("lo-southstar-1-tang-2-khay-yxd-20c", 6, "Im5", False),
    ("lo-southstar-1-tang-2-khay-yxd-20ci", 6, "Im4", False),
    ("lo-gas-southstar-1-tang-2-khay-yxy-20a", 6, "Im8", False),
    ("lo-southstar-2-tang-4-khay-yxd-40c", 6, "Im3", False),
    ("lo-gas-southstar-2-tang-4-khay-yxy-40a", 6, "Im7", False),
    ("lo-southstar-3-tang-6-khay-yxd-60c", 6, "Im6", False),
    # Page 07 — Lò nướng tầng lớn & Lò đối lưu (9)
    ("lo-gas-southstar-3-tang-6-khay-yxy-60a", 7, "Im7", False),
    ("lo-southstar-3-tang-9-khay-yxd-90c", 7, "Im1", False),
    ("lo-gas-southstar-3-tang-9-khay-yxy-90a", 7, "Im0", False),
    ("lo-doi-luu-5-khay-arble-ybr-5d", 7, "Im4", False),
    ("lo-doi-luu-5-khay-southstar-nfc-5d", 7, "Im3", False),
    ("lo-doi-luu-8-khay-arble-ybr-8d", 7, "Im2", False),
    ("lo-doi-luu-8-khay-southstar-nfc-8d", 7, "Im6", False),
    ("lo-doi-luu-10-khay-arble-ybr-10d", 7, "Im5", False),
    ("lo-doi-luu-10-khay-southstar-nfc-10d", 7, "Im8", False),
    # Page 09 — Máy đánh kem 7 Lít (4)
    ("may-danh-kem-joly-7l-ql-7500", 9, "Im0", False),
    ("may-danh-kem-joly-7l-ql-7600", 9, "Im1", False),
    ("may-danh-kem-7l-b7a", 9, "Im2", False),
    ("may-danh-kem-7l-b7p", 9, "Im3", False),
    # Page 11 — Máy đánh trứng 10L - 20L (4)
    ("may-danh-trung-10l-b10g", 11, "Im0", False),
    ("may-danh-trung-15l-b15g", 11, "Im1", False),
    ("may-danh-trung-20l-b20g", 11, "Im2", False),
    ("may-danh-trung-20l-b20f", 11, "Im3", False),
    # Page 12 — Máy đánh trứng 20L - 40L (4)
    ("may-danh-trung-20l-sm-p20l", 12, "Im0", False),
    ("may-danh-trung-30l-b30g", 12, "Im1", False),
    ("may-danh-trung-30l-b30b", 12, "Im2", False),
    ("may-danh-trung-40l-b40b", 12, "Im3", False),
    # Page 14 — Tủ trưng bày bánh kem 3 - 4 tầng (4)
    ("tu-trung-bay-banh-kem-3-tang-say-2-mat", 14, "Im0", False),
    ("tu-trung-bay-banh-kem-3-tang-say-5-mat", 14, "Im1", False),
    ("tu-trung-bay-banh-kem-4-tang-say-2-mat", 14, "Im2", False),
    ("tu-trung-bay-banh-kem-4-tang-say-5-mat", 14, "Im3", False),
    # Page 15 — Tủ trưng bày bánh kem 5 tầng & 2 tầng mini (4)
    ("tu-trung-bay-banh-kem-5-tang-say-2-mat", 15, "Im0", False),
    ("tu-trung-bay-banh-kem-5-tang-say-5-mat", 15, "Im1", False),
    ("tu-trung-bay-banh-kem-2-tang-mini-kinh-vuong", 15, "Im2", False),
    ("tu-trung-bay-banh-kem-2-tang-mini-kinh-cong", 15, "Im3", False),
    # Page 17 — Tủ mát bảo quản (4)
    ("tu-mat-bao-quan-2-canh-aroc", 17, "Im1", False),
    ("tu-mat-bao-quan-3-canh-aroc", 17, "Im2", False),
    ("tu-mat-bao-quan-2-canh-tieu-chuan", 17, "Im3", False),
    ("tu-mat-bao-quan-3-canh-tieu-chuan", 17, "Im4", False),
    # Page 19 — Lò xoay công nghiệp (3)
    ("lo-xoay-5-khay-nhap-khau", 19, "Im0", False),
    ("lo-xoay-cong-nghiep-nhap-khau", 19, "Im1", False),
    ("lo-xoay-cong-nghiep-viet-nam", 19, "Im2", True),  # Clean old blue sticker on hood
    # Page 21 — Máy trộn bột (6)
    ("may-tron-bot-10-15l-ssd10d-ssd15d", 21, "Im4", False),
    ("may-tron-bot-20l-hs-20", 21, "Im3", False),
    ("may-tron-bot-30l-hs-30", 21, "Im2", False),
    ("may-tron-bot-cong-nghiep-sm25-jch", 21, "Im6", False),
    ("may-tron-bot-viet-nam-m7s-m10s", 21, "Im5", False),
    ("may-tron-bot-viet-nam-inox-m7i-m10i", 21, "Im7", False),
    # Page 23 — Máy chia bột (3)
    ("may-chia-bot-tay-36-phan", 23, "Im1", False),
    ("may-chia-bot-dien-36-phan", 23, "Im2", False),
    ("may-chia-bot-vo-tron-30-phan", 23, "Im3", False),
    # Page 25 — Máy vê bột (3)
    ("may-ve-bot-mot-nguoi-lam", 25, "Im0", False),
    ("may-ve-bot-mot-bang-tai", 25, "Im1", False),
    ("may-ve-bot-nhap-khau", 25, "Im2", False),
    # Page 27 — Máy cán bột (4)
    ("may-can-bot-de-ban-mini-fkm220", 27, "Im0", False),
    ("may-can-bot-viet-nam-vn-c1", 27, "Im1", False),
    ("may-can-bot-de-ban-fdd-t450a-t520a", 27, "Im2", False),
    ("may-can-bot-dung-fdd-f520-f650", 27, "Im3", False),
    # Page 29 — Tủ hấp bánh bao (3)
    ("tu-hap-banh-bao-chin-viet-nam-5-khay", 29, "Im0", False),
    ("tu-hap-banh-bao-chin-nhap-khau-5-khay", 29, "Im1", False),
    ("tu-hap-banh-bao-song-nhap-khau", 29, "Im2", False),
    # Page 31 — Thiết bị phụ kiện chế biến (6)
    ("bep-chien-don-6l-sn01", 31, "Im2", False),
    ("bep-chien-doi-12l-sn01s", 31, "Im1", False),
    ("bep-chien-doi-12l-3kw-sn02", 31, "Im0", False),
    ("may-cha-lang-banh-kem-xm36", 31, "Im4", False),
    ("may-cat-sandwich-s25-s27-s31", 31, "Im3", False),
    ("may-cat-thit-ks-100e", 31, "Im5", False),
]


def extract_single_xobj(page, key: str) -> Image.Image:
    xobjs = page['/Resources']['/XObject'].get_object()
    xobj = xobjs[f'/{key}'].get_object()
    _, _, pil_img = _xobj_to_image(xobj)
    return pil_img


def clean_blue_sticker_region(work: Image.Image, x_range: tuple[float, float], y_range: tuple[float, float]) -> None:
    px = work.load()
    w, h = work.size
    min_x, min_y, max_x, max_y = w, h, 0, 0
    for y in range(int(h * y_range[0]), int(h * y_range[1])):
        for x in range(int(w * x_range[0]), int(w * x_range[1])):
            r, g, b = px[x, y]
            if b - r > 18 and b > 85:
                min_x = min(min_x, x)
                min_y = min(min_y, y)
                max_x = max(max_x, x)
                max_y = max(max_y, y)
    if max_x > min_x and max_y > min_y:
        pad_x = int((max_x - min_x) * 0.10) + 4
        pad_y = int((max_y - min_y) * 0.12) + 3
        x0 = max(0, min_x - pad_x)
        y0 = max(0, min_y - pad_y)
        x1 = min(w - 1, max_x + pad_x)
        y1 = min(h - 1, max_y + pad_y)
        for y in range(y0, y1 + 1):
            left_c = px[max(0, x0 - 2), y] if x0 >= 2 else (232, 235, 238)
            right_c = px[min(w - 1, x1 + 2), y] if x1 + 2 < w else (232, 235, 238)
            span = max(1, x1 - x0)
            for x in range(x0, x1 + 1):
                t = (x - x0) / span
                px[x, y] = (
                    int(left_c[0] * (1 - t) + right_c[0] * t),
                    int(left_c[1] * (1 - t) + right_c[1] * t),
                    int(left_c[2] * (1 - t) + right_c[2] * t),
                )
        patch = work.crop((x0, y0, x1, y1)).filter(ImageFilter.GaussianBlur(radius=2))
        work.paste(patch, (x0, y0))


def normalize_image(img: Image.Image, max_dim: int = 960, clean_sticker: bool = False, clean_category_reflection: bool = False) -> Image.Image:
    # Convert CMYK / Palette properly; preserve RGBA transparency if present!
    if img.mode == "CMYK":
        img = img.convert("RGB")
    elif img.mode == "P":
        img = img.convert("RGBA")
    elif img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGBA" if "A" in img.mode else "RGB")

    # Remove old blue branding sticker on Lò xoay Việt Nam & its category hero reflection
    if clean_sticker or clean_category_reflection:
        work = img.convert("RGB")
        if clean_sticker:
            clean_blue_sticker_region(work, (0.45, 0.85), (0.04, 0.30))
        if clean_category_reflection:
            clean_blue_sticker_region(work, (0.14, 0.32), (0.18, 0.29))
            clean_blue_sticker_region(work, (0.14, 0.32), (0.70, 0.82))
        if img.mode == "RGBA":
            r_ch, g_ch, b_ch = work.split()
            a_ch = img.split()[3]
            img = Image.merge("RGBA", (r_ch, g_ch, b_ch, a_ch))
        else:
            img = work

    # Auto-trim excessive transparent padding if RGBA, then add uniform breathing room
    if img.mode == "RGBA":
        alpha = img.split()[3]
        bbox = alpha.getbbox()
        if bbox:
            img = img.crop(bbox)

    # Resize down if larger than max_dim while keeping crisp Lanczos sharpness
    w, h = img.size
    if max(w, h) > max_dim:
        scale = max_dim / float(max(w, h))
        img = img.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.Resampling.LANCZOS)

    return img


def main():
    reader = pypdf.PdfReader(str(PDF_PATH))
    def get_img(pno: int, key: str) -> Image.Image:
        return extract_single_xobj(reader.pages[pno - 1], key)

    print(f"Extracting {len(CATEGORY_IMAGE_MAP)} category images...")
    for slug, pno, key in CATEGORY_IMAGE_MAP:
        raw = get_img(pno, key)
        norm = normalize_image(
            raw,
            max_dim=1200,
            clean_sticker=False,
            clean_category_reflection=(slug == "lo-xoay-cong-nghiep"),
        )
        out_path = OUT_CATEGORIES / f"{slug}.webp"
        norm.save(out_path, "WEBP", quality=86, method=4)

    print(f"Extracting {len(PRODUCT_IMAGE_MAP)} product images...")
    thumbs = []
    for idx, (slug, pno, key, clean_flag) in enumerate(PRODUCT_IMAGE_MAP):
        raw = get_img(pno, key)
        norm = normalize_image(raw, max_dim=920, clean_sticker=clean_flag)
        out_path = OUT_PRODUCTS / f"{slug}.webp"
        norm.save(out_path, "WEBP", quality=88, method=4)
        thumbs.append((idx + 1, slug, norm))

    # Build visual audit contact sheet (10 cols x 7 rows)
    cols, rows = 10, 7
    cell_w, cell_h = 180, 190
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h), (246, 242, 234))
    draw = ImageDraw.Draw(sheet)
    for i, (num, slug, im) in enumerate(thumbs):
        cx = (i % cols) * cell_w
        cy = (i // cols) * cell_h
        draw.rectangle([cx + 4, cy + 4, cx + cell_w - 4, cy + cell_h - 4], fill=(234, 228, 217), outline=(210, 202, 188))
        preview = im.copy()
        preview.thumbnail((cell_w - 20, cell_h - 40), Image.Resampling.LANCZOS)
        px_off = cx + (cell_w - preview.width) // 2
        py_off = cy + 8 + (cell_h - 40 - preview.height) // 2
        if preview.mode == "RGBA":
            sheet.paste(preview, (px_off, py_off), preview)
        else:
            sheet.paste(preview, (px_off, py_off))
        label = f"#{num:02d} {slug[:18]}"
        draw.text((cx + 8, cy + cell_h - 22), label, fill=(24, 24, 26))

    audit_path = AUDIT_DIR / "audit_products_70.png"
    sheet.save(audit_path, "PNG")
    total_kb = sum(p.stat().st_size for p in OUT_PRODUCTS.glob("*.webp")) / 1024
    cat_kb = sum(p.stat().st_size for p in OUT_CATEGORIES.glob("*.webp")) / 1024
    print(f"DONE! 70 products ({total_kb:.1f} KB total, avg {total_kb/70:.1f} KB/img) + 12 categories ({cat_kb:.1f} KB total).")
    print(f"Audit sheet saved to: {audit_path}")


if __name__ == "__main__":
    main()
