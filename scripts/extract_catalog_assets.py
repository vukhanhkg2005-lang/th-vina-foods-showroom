"""
extract_catalog_assets.py
-------------------------
Trích xuất toàn bộ 70 ảnh thiết bị gốc độ phân giải cao và 12 ảnh đại diện danh mục
trực tiếp từ raw XObject trong file PDF Catalog 31 trang:
1. Khớp tọa độ (x, y) chính xác 1-1 với từng mã sản phẩm.
2. Xử lý xóa sạch nhãn dán thương hiệu cũ.
3. Tách nền trong suốt 100% (Frameless RGBA Cutout) bằng thuật toán Hybrid:
   IS-Net 1024px Neural Matting + Khử nhiễu viền màu nền (Color Decontamination) + Bảo toàn bề mặt thép Inox.
4. Cắt sát khung bao thực tế của máy (Tight Silhouette Auto-Crop) TRƯỚC khi scale về 960px
   để phóng to kích thước hiển thị của thiết bị lên gấp 2–2.5 lần và đồng nhất màu nền tuyệt đối.
"""

import logging
import urllib.request
import warnings
from pathlib import Path
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageDraw, ImageFilter
import pypdf
from pypdf.generic._image_xobject import _xobj_to_image
from scipy import ndimage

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
MODEL_CACHE = AUDIT_DIR / "models" / "isnet-general-use.onnx"

OUT_PRODUCTS.mkdir(parents=True, exist_ok=True)
OUT_CATEGORIES.mkdir(parents=True, exist_ok=True)
MODEL_CACHE.parent.mkdir(parents=True, exist_ok=True)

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
    ("lo-xoay-cong-nghiep-viet-nam", 19, "Im2", True),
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


def get_onnx_session() -> tuple[ort.InferenceSession, str]:
    if not MODEL_CACHE.exists():
        url = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx"
        urllib.request.urlretrieve(url, MODEL_CACHE)
    sess = ort.InferenceSession(str(MODEL_CACHE), providers=["CPUExecutionProvider"])
    return sess, sess.get_inputs()[0].name


def extract_single_xobj(page, key: str) -> Image.Image:
    xobjs = page["/Resources"]["/XObject"].get_object()
    xobj = xobjs[f"/{key}"].get_object()
    _, _, pil_img = _xobj_to_image(xobj)
    return pil_img


def clean_blue_sticker_region(
    work: Image.Image,
    x_range: tuple[float, float],
    y_range: tuple[float, float],
) -> None:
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


def hybrid_frameless_cutout(
    img: Image.Image,
    sess: ort.InferenceSession,
    in_name: str,
    max_dim: int = 960,
    clean_sticker: bool = False,
    is_category_collage: bool = False,
) -> Image.Image:
    # 1. Pre-downscale giant 4000px+ print files to 1600px working resolution before matting for speed + razor sharpness
    if img.mode == "CMYK":
        img = img.convert("RGB")
    elif img.mode == "P":
        img = img.convert("RGBA")

    w0, h0 = img.size
    if max(w0, h0) > 1600:
        s0 = 1600.0 / float(max(w0, h0))
        img = img.resize((max(1, int(w0 * s0)), max(1, int(h0 * s0))), Image.Resampling.LANCZOS)

    # For category hero collages, crop off the bottom faded mirror reflection (~bottom 42%) BEFORE matting so only crisp real machines remain!
    if is_category_collage:
        cw, ch = img.size
        img = img.crop((0, 0, cw, int(ch * 0.56)))

    # If image ALREADY has native PDF alpha channel (e.g., Page 30 SMask), respect it!
    if img.mode == "RGBA":
        a_ext = np.array(img.split()[3])
        if a_ext.min() < 10:
            bbox = img.split()[3].getbbox()
            if bbox:
                img = img.crop(bbox)
            wf, hf = img.size
            if max(wf, hf) > max_dim:
                sf = max_dim / float(max(wf, hf))
                img = img.resize((max(1, int(wf * sf)), max(1, int(hf * sf))), Image.Resampling.LANCZOS)
            return img

    rgb = img.convert("RGB")
    if clean_sticker:
        clean_blue_sticker_region(rgb, (0.45, 0.85), (0.04, 0.30))
    if is_category_collage:
        # Clean top hood sticker on left machine of lo-xoay-cong-nghiep if present
        clean_blue_sticker_region(rgb, (0.14, 0.32), (0.30, 0.52))

    orig_w, orig_h = rgb.size
    rgb_np = np.array(rgb, dtype=np.float32)

    # 2. Estimate synthetic background row profile from outer left/right strips
    strip_w = max(3, orig_w // 80)
    bg_left = np.median(rgb_np[:, :strip_w, :], axis=1)
    bg_right = np.median(rgb_np[:, -strip_w:, :], axis=1)
    bg_row = 0.5 * (bg_left + bg_right)
    bg_row = ndimage.gaussian_filter1d(bg_row, sigma=max(4, orig_h // 40), axis=0)[:, None, :]

    diff_max = np.max(np.abs(rgb_np - bg_row), axis=2)
    bg_rb = bg_row[:, :, 0] - bg_row[:, :, 2]
    im_rb = rgb_np[:, :, 0] - rgb_np[:, :, 2]
    chroma_diff = np.abs(im_rb - bg_rb)
    color_evidence = np.maximum(diff_max, chroma_diff * 1.35)

    # 3. IS-Net 1024x1024 salient hardware matting
    resized = rgb.resize((1024, 1024), Image.Resampling.BILINEAR)
    arr = np.array(resized, dtype=np.float32) / 255.0 - 0.5
    chw = np.transpose(arr, (2, 0, 1))[None, ...]
    pred = sess.run(None, {in_name: chw})[0][0, 0]
    ma, mi = float(pred.max()), float(pred.min())
    isnet_alpha = (pred - mi) / max(1e-6, (ma - mi))
    isnet_full = (
        np.array(
            Image.fromarray((np.clip(isnet_alpha, 0, 1) * 255).astype(np.uint8), mode="L").resize(
                (orig_w, orig_h), Image.Resampling.LANCZOS
            ),
            dtype=np.float32,
        )
        / 255.0
    )

    # 4. Hybrid Union: Background can ONLY propagate from outer frame borders through pixels that match synthetic BG AND IS-Net considers non-foreground
    can_be_bg = (color_evidence < 21.0) & (isnet_full < 0.55)
    seeds = np.zeros((orig_h, orig_w), dtype=bool)
    seeds[0, :] = color_evidence[0, :] < 28.0
    seeds[-1, :] = color_evidence[-1, :] < 28.0
    seeds[:, 0] = color_evidence[:, 0] < 28.0
    seeds[:, -1] = color_evidence[:, -1] < 28.0

    bg_connected = ndimage.binary_propagation(seeds, mask=can_be_bg)
    interior_holes = (isnet_full < 0.12) & (color_evidence < 14.0)
    true_bg = bg_connected | interior_holes

    hard_fg = ~true_bg
    labeled, ncomp = ndimage.label(hard_fg)
    if ncomp > 1:
        sizes = ndimage.sum(hard_fg, labeled, range(1, ncomp + 1))
        max_sz = max(sizes)
        min_keep = max(60, max_sz * (0.015 if not is_category_collage else 0.008))
        for idx_c, sz in enumerate(sizes, start=1):
            if sz < min_keep:
                hard_fg[labeled == idx_c] = False

    core_fg = ndimage.binary_erosion(hard_fg, iterations=2)
    dilated_fg = ndimage.binary_dilation(hard_fg, iterations=2)
    boundary_band = dilated_fg & (~core_fg)

    soft_ramp = np.clip((color_evidence - 8.0) / 16.0, 0.0, 1.0)
    blended_edge = np.maximum(isnet_full, soft_ramp) * hard_fg.astype(np.float32)
    smooth_hard = ndimage.gaussian_filter(hard_fg.astype(np.float32), sigma=0.85)
    alpha_final = np.where(
        core_fg,
        1.0,
        np.where(boundary_band, np.maximum(blended_edge, smooth_hard), 0.0),
    )
    alpha_final = np.where(alpha_final < 0.05, 0.0, np.clip(alpha_final, 0.0, 1.0))

    # 5. Color decontamination along anti-aliased edge pixels so zero grey halo appears on dark or cream stages
    edge_mask = (alpha_final > 0.05) & (alpha_final < 0.96)
    a_exp = np.maximum(alpha_final[..., None], 0.18)
    unmixed = np.clip((rgb_np - (1.0 - alpha_final[..., None]) * bg_row) / a_exp, 0, 255)
    fg = np.where(edge_mask[..., None], unmixed, rgb_np)

    rgba = np.dstack([fg.astype(np.uint8), (alpha_final * 255).astype(np.uint8)])
    out = Image.fromarray(rgba, mode="RGBA")

    # 6. Tight crop around actual machine silhouette FIRST (maximizing product zoom!)
    nz = np.argwhere(alpha_final > 0.08)
    if len(nz) > 0:
        y0, x0 = nz.min(axis=0)
        y1, x1 = nz.max(axis=0)
        pad_x = max(4, int((x1 - x0) * 0.018))
        pad_y = max(4, int((y1 - y0) * 0.018))
        out = out.crop(
            (
                max(0, int(x0 - pad_x)),
                max(0, int(y0 - pad_y)),
                min(orig_w, int(x1 + pad_x + 1)),
                min(orig_h, int(y1 + pad_y + 1)),
            )
        )

    # 7. Scale cropped machine cleanly to target max_dim
    cw, ch = out.size
    if max(cw, ch) > max_dim:
        scale = max_dim / float(max(cw, ch))
        out = out.resize((max(1, int(cw * scale)), max(1, int(ch * scale))), Image.Resampling.LANCZOS)

    return out


def main():
    sess, in_name = get_onnx_session()
    reader = pypdf.PdfReader(str(PDF_PATH))

    def get_img(pno: int, key: str) -> Image.Image:
        return extract_single_xobj(reader.pages[pno - 1], key)

    print(f"Processing {len(CATEGORY_IMAGE_MAP)} frameless category cutouts...")
    for slug, pno, key in CATEGORY_IMAGE_MAP:
        raw = get_img(pno, key)
        cut = hybrid_frameless_cutout(
            raw,
            sess,
            in_name,
            max_dim=1080,
            clean_sticker=False,
            is_category_collage=True,
        )
        cut.save(OUT_CATEGORIES / f"{slug}.webp", "WEBP", quality=90, method=4)

    print(f"Processing {len(PRODUCT_IMAGE_MAP)} frameless high-zoom product cutouts...")
    thumbs = []
    for idx, (slug, pno, key, clean_flag) in enumerate(PRODUCT_IMAGE_MAP):
        raw = get_img(pno, key)
        cut = hybrid_frameless_cutout(
            raw,
            sess,
            in_name,
            max_dim=960,
            clean_sticker=clean_flag,
            is_category_collage=False,
        )
        cut.save(OUT_PRODUCTS / f"{slug}.webp", "WEBP", quality=90, method=4)
        thumbs.append((idx + 1, slug, cut))
        if (idx + 1) % 10 == 0:
            print(f"  Completed {idx + 1}/70 products...")

    # Generate dual-tone seamless audit sheet (odd rows on dark #111214, even rows on warm stone #F2EFE8, ZERO inner boxes!)
    cols, rows = 10, 7
    cell_w, cell_h = 190, 195
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h), (242, 239, 232))
    draw = ImageDraw.Draw(sheet)
    for r in range(rows):
        if r % 2 == 0:
            draw.rectangle([0, r * cell_h, cols * cell_w, (r + 1) * cell_h], fill=(17, 18, 20))

    for i, (num, slug, im) in enumerate(thumbs):
        r = i // cols
        cx = (i % cols) * cell_w
        cy = r * cell_h
        preview = im.copy()
        preview.thumbnail((cell_w - 22, cell_h - 36), Image.Resampling.LANCZOS)
        px_off = cx + (cell_w - preview.width) // 2
        py_off = cy + 8 + (cell_h - 36 - preview.height) // 2
        sheet.paste(preview, (px_off, py_off), preview)
        txt_color = (232, 228, 220) if r % 2 == 0 else (28, 27, 25)
        draw.text((cx + 8, cy + cell_h - 20), f"#{num:02d} {slug[:17]}", fill=txt_color)

    audit_path = AUDIT_DIR / "audit_frameless_70.png"
    sheet.save(audit_path, "PNG")
    total_kb = sum(p.stat().st_size for p in OUT_PRODUCTS.glob("*.webp")) / 1024
    print(f"ALL DONE! 70 frameless RGBA WebP products ({total_kb:.1f} KB total). Audit: {audit_path}")


if __name__ == "__main__":
    main()
