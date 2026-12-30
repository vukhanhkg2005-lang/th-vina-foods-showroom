"""
repair_all_70_solid_cutouts.py
------------------------------
Tái tạo toàn bộ 70 ảnh sản phẩm riêng biệt từ raw XObject gốc trong Catalog PDF với quy tắc:
1. BẢO TOÀN 100% PHẦN GIỮA SẢN PHẨM (ZERO INTERIOR HOLES):
   - Chỉ tách bỏ vùng nền studio xám kết nối trực tiếp từ 4 cạnh viền ngoài ảnh.
   - Bắt buộc lấp kín toàn bộ lỗ hổng bên trong đường bao thiết bị (binary_fill_holes + morphological closing)
     để không bao giờ xảy ra hiện tượng bị thủng / bị đen ở giữa thân máy Inox, kính tủ hay cối trắng.
2. Cắt sát biên dạng thực (Tight Auto-Crop) phóng lớn sản phẩm và khử viền xám (Color Decontamination).
3. Xuất bảng kiểm định trên nền Neon Magenta (#FF00FF) & Đen (#0D0E10): nếu có bất kỳ điểm thủng nào
   ở giữa máy sẽ lộ màu hồng neon ngay lập tức để kiểm tra chính xác 100%.
"""

import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
import pypdf
from scipy import ndimage

sys.path.insert(0, str(Path(__file__).resolve().parent))
import extract_catalog_assets as ex


def solid_interior_cutout(
    img: Image.Image,
    sess,
    in_name: str,
    slug: str,
    clean_sticker: bool = False,
    max_dim: int = 960,
) -> Image.Image:
    if img.mode == "CMYK":
        img = img.convert("RGB")
    elif img.mode == "P":
        img = img.convert("RGBA")

    w0, h0 = img.size
    if max(w0, h0) > 1600:
        s0 = 1600.0 / float(max(w0, h0))
        img = img.resize((max(1, int(w0 * s0)), max(1, int(h0 * s0))), Image.Resampling.LANCZOS)

    rgb = img.convert("RGB")
    if clean_sticker:
        ex.clean_blue_sticker_region(rgb, (0.45, 0.85), (0.04, 0.30))

    # Clean cyan watermark on #41 (tu-mat-bao-quan-2-canh-tieu-chuan) directly on raw RGB before cutout
    if slug == "tu-mat-bao-quan-2-canh-tieu-chuan":
        arr_w = np.array(rgb, dtype=np.float32)
        hw, ww, _ = arr_w.shape
        y0w, y1w = int(hw * 0.62), int(hw * 0.86)
        x0w, x1w = int(ww * 0.15), int(ww * 0.85)
        reg = arr_w[y0w:y1w, x0w:x1w]
        cmask = ndimage.binary_dilation((reg[:, :, 2] - reg[:, :, 0]) > 14, iterations=2)
        for ry in range(y1w - y0w):
            for rx in range(x1w - x0w):
                if cmask[ry, rx]:
                    sy = max(0, y0w - 10 + (ry % 5))
                    arr_w[y0w + ry, x0w + rx] = arr_w[sy, x0w + rx]
        rgb = Image.fromarray(arr_w.astype(np.uint8), mode="RGB")

    ow, oh = rgb.size
    rgb_np = np.array(rgb, dtype=np.float32)

    # 1. Row-wise synthetic studio background profile sampled from outer left/right borders
    strip_w = max(3, ow // 80)
    bg_left = np.median(rgb_np[:, :strip_w, :], axis=1)
    bg_right = np.median(rgb_np[:, -strip_w:, :], axis=1)
    # If one edge touches the machine, pick the smoother/cooler grey border
    bg_row = 0.5 * (bg_left + bg_right)
    bg_row = ndimage.gaussian_filter1d(bg_row, sigma=max(4, oh // 36), axis=0)[:, None, :]

    diff_max = np.max(np.abs(rgb_np - bg_row), axis=2)
    chroma_diff = np.abs((rgb_np[:, :, 0] - rgb_np[:, :, 2]) - (bg_row[:, :, 0] - bg_row[:, :, 2]))
    color_evidence = np.maximum(diff_max, chroma_diff * 1.45)

    # Local edge gradient: synthetic studio backdrop has near-zero local gradient (< 4), while machine rims have sharp edges
    gray = rgb_np.mean(axis=2)
    gx = ndimage.sobel(gray, axis=1)
    gy = ndimage.sobel(gray, axis=0)
    grad = np.hypot(gx, gy)

    # 2. IS-Net 1024px salient silhouette prediction
    resized = rgb.resize((1024, 1024), Image.Resampling.BILINEAR)
    arr = np.array(resized, dtype=np.float32) / 255.0 - 0.5
    chw = np.transpose(arr, (2, 0, 1))[None, ...]
    pred = sess.run(None, {in_name: chw})[0][0, 0]
    ma, mi = float(pred.max()), float(pred.min())
    isnet_alpha = (pred - mi) / max(1e-6, (ma - mi))
    isnet_full = (
        np.array(
            Image.fromarray((np.clip(isnet_alpha, 0, 1) * 255).astype(np.uint8), mode="L").resize(
                (ow, oh), Image.Resampling.LANCZOS
            ),
            dtype=np.float32,
        )
        / 255.0
    )

    # 3. STRICT OUTER-ONLY BACKGROUND FLOOD:
    # A pixel can ONLY be outer background if:
    # - It is closely matching the synthetic grey gradient (color_evidence < 14.5)
    # - It has smooth studio texture (grad < 11.0)
    # - AND IS-Net strongly agrees it is NOT part of the machine (isnet_full < 0.25)
    can_be_outer_bg = (color_evidence < 14.5) & (grad < 11.0) & (isnet_full < 0.25)

    seeds = np.zeros((oh, ow), dtype=bool)
    seeds[0, :] = color_evidence[0, :] < 24.0
    seeds[-1, :] = color_evidence[-1, :] < 24.0
    seeds[:, 0] = color_evidence[:, 0] < 24.0
    seeds[:, -1] = color_evidence[:, -1] < 24.0

    outer_bg = ndimage.binary_propagation(seeds, mask=can_be_outer_bg)

    # Also catch outer studio corners where IS-Net is near zero (< 0.04) and color_evidence < 20, connected to border
    outer_bg_wide = ndimage.binary_propagation(
        seeds, mask=(color_evidence < 20.0) & (isnet_full < 0.05)
    )
    true_outer_bg = outer_bg | outer_bg_wide

    # 4. SOLID FOREGROUND WITH 100% INTERIOR HOLE FILLING!
    # Never punch holes inside the middle of any machine!
    hard_fg = ~true_outer_bg
    # Seal any tiny 3-5px rim gaps before filling interior so white panels / glass windows never leak
    hard_fg = ndimage.binary_closing(hard_fg, structure=np.ones((7, 7)))
    hard_fg = ndimage.binary_fill_holes(hard_fg)

    # Remove any disconnected tiny dust specks outside the main machine
    labeled, ncomp = ndimage.label(hard_fg)
    if ncomp > 1:
        sizes = ndimage.sum(hard_fg, labeled, range(1, ncomp + 1))
        max_sz = max(sizes)
        for idx_c, sz in enumerate(sizes, start=1):
            if sz < max(100, max_sz * 0.015):
                hard_fg[labeled == idx_c] = False

    # 5. Clean anti-aliased outer contour (100% opaque 1.0 inside core_fg — ZERO transparency inside machine!)
    core_fg = ndimage.binary_erosion(hard_fg, iterations=2)
    smooth_contour = ndimage.gaussian_filter(hard_fg.astype(np.float32), sigma=0.8)
    alpha_final = np.where(core_fg, 1.0, np.where(hard_fg, np.maximum(smooth_contour, 0.88), np.where(smooth_contour > 0.18, smooth_contour * 0.7, 0.0)))
    alpha_final = np.clip(alpha_final, 0.0, 1.0)

    # 6. Edge color decontamination (removes cool grey halo on 2px outer rim only; interior pixels untouched!)
    edge_mask = (~core_fg) & (alpha_final > 0.05)
    a_exp = np.maximum(alpha_final[..., None], 0.25)
    unmixed = np.clip((rgb_np - (1.0 - alpha_final[..., None]) * bg_row) / a_exp, 0, 255)
    fg = np.where(edge_mask[..., None], unmixed, rgb_np)

    rgba = np.dstack([fg.astype(np.uint8), (alpha_final * 255).astype(np.uint8)])
    out = Image.fromarray(rgba, mode="RGBA")

    # 7. Tight silhouette crop
    nz = np.argwhere(alpha_final > 0.1)
    if len(nz) > 0:
        y0, x0 = nz.min(axis=0)
        y1, x1 = nz.max(axis=0)
        pad_x = max(4, int((x1 - x0) * 0.018))
        pad_y = max(4, int((y1 - y0) * 0.018))
        out = out.crop(
            (
                max(0, int(x0 - pad_x)),
                max(0, int(y0 - pad_y)),
                min(ow, int(x1 + pad_x + 1)),
                min(oh, int(y1 + pad_y + 1)),
            )
        )

    cw, ch = out.size
    if max(cw, ch) > max_dim:
        sc = max_dim / float(max(cw, ch))
        out = out.resize((max(1, int(cw * sc)), max(1, int(ch * sc))), Image.Resampling.LANCZOS)

    return out


def main():
    sess, in_name = ex.get_onnx_session()
    reader = pypdf.PdfReader(str(ex.PDF_PATH))

    thumbs = []
    print("Rebuilding all 70 individual product cutouts with 100% solid interiors...")
    for idx, (slug, pno, key, clean_flag) in enumerate(ex.PRODUCT_IMAGE_MAP):
        raw = ex.extract_single_xobj(reader.pages[pno - 1], key)
        cut = solid_interior_cutout(raw, sess, in_name, slug=slug, clean_sticker=clean_flag, max_dim=960)
        cut.save(ex.OUT_PRODUCTS / f"{slug}.webp", "WEBP", quality=90, method=4)
        thumbs.append((idx + 1, slug, cut))
        if (idx + 1) % 10 == 0:
            print(f"  Processed {idx + 1}/70...")

    # Diagnostic Contact Sheet on NEON MAGENTA (#FF00D4) & DARK (#111214) split per cell!
    # Left half of each cell = #111214 Dark, Right half = #E820A8 Bright Magenta so ANY interior hole is 100% obvious!
    cols, rows = 10, 7
    cw, ch = 190, 195
    sheet = Image.new("RGB", (cols * cw, rows * ch), (18, 19, 22))
    draw = ImageDraw.Draw(sheet)
    for r in range(rows):
        for c in range(cols):
            x0, y0 = c * cw, r * ch
            draw.rectangle([x0 + cw // 2, y0, x0 + cw, y0 + ch - 22], fill=(225, 36, 155))
            draw.rectangle([x0, y0 + ch - 22, x0 + cw, y0 + ch], fill=(238, 233, 224))

    for i, (num, slug, im) in enumerate(thumbs):
        cx = (i % cols) * cw
        cy = (i // cols) * ch
        preview = im.copy()
        preview.thumbnail((cw - 18, ch - 34), Image.Resampling.LANCZOS)
        px_off = cx + (cw - preview.width) // 2
        py_off = cy + 6 + (ch - 34 - preview.height) // 2
        sheet.paste(preview, (px_off, py_off), preview)
        draw.text((cx + 6, cy + ch - 18), f"#{num:02d} {slug[:18]}", fill=(20, 20, 22))

    out_audit = ex.AUDIT_DIR / "audit_solid_magenta_70.png"
    sheet.save(out_audit, "PNG")
    print("DONE! Saved magenta hole-detection audit to:", out_audit)


if __name__ == "__main__":
    main()
