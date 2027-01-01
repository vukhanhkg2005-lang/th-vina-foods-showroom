import type {
  CompanyConfig,
  Product,
  ProductVariant,
  QuoteCustomerMeta,
  ResolvedQuoteItem,
} from '@/types/catalog';
import type { QuoteSummaryStats } from '@/hooks/useQuoteTray';

export interface FormattedPrice {
  text: string;
  isContact: boolean;
  numericValue: number | null;
}

/**
 * Định dạng giá bán linh hoạt:
 * - Nếu trống / null / "Liên hệ" -> trả về nhãn mặc định ("Liên hệ nhận báo giá")
 * - Nếu là số (14500000 hoặc "14500000") -> "14.500.000 ₫"
 * - Nếu là khoảng giá ("14.500.000 - 18.000.000") -> giữ nguyên kèm đơn vị ₫
 */
export function formatProductPrice(
  rawPrice: number | string | null | undefined,
  defaultLabel = 'Liên hệ nhận báo giá',
): FormattedPrice {
  if (rawPrice === null || rawPrice === undefined) {
    return { text: defaultLabel, isContact: true, numericValue: null };
  }

  if (typeof rawPrice === 'number') {
    if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
      return { text: defaultLabel, isContact: true, numericValue: null };
    }
    return {
      text: `${new Intl.NumberFormat('vi-VN').format(Math.round(rawPrice))} ₫`,
      isContact: false,
      numericValue: rawPrice,
    };
  }

  const trimmed = rawPrice.trim();
  if (!trimmed || /^(li[eê]n\s*h[eệ]|contact|call|null|undefined|-)$/i.test(trimmed)) {
    return { text: defaultLabel, isContact: true, numericValue: null };
  }

  // Nếu chuỗi chỉ chứa chữ số (và dấu chấm/phẩy phân cách hàng nghìn của VN)
  const digitsOnly = trimmed.replace(/[.\s,₫đvnđVND]/gi, '');
  if (/^\d+$/.test(digitsOnly)) {
    const num = Number(digitsOnly);
    if (num > 0) {
      return {
        text: `${new Intl.NumberFormat('vi-VN').format(num)} ₫`,
        isContact: false,
        numericValue: num,
      };
    }
  }

  // Khoảng giá hoặc chuỗi tùy chỉnh từ Google Sheets
  const hasCurrency = /[₫đ]|vnđ|vnd/i.test(trimmed);
  return {
    text: hasCurrency ? trimmed : `${trimmed} ₫`,
    isContact: false,
    numericValue: null,
  };
}

/**
 * Trích xuất Google Drive FILE_ID từ mọi định dạng link chia sẻ phổ biến
 */
export function extractGoogleDriveFileId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed.includes('drive.google.com') && !trimmed.includes('docs.google.com')) {
    return null;
  }

  const filePathMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{15,})/);
  if (filePathMatch?.[1]) return filePathMatch[1];

  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
  if (idParamMatch?.[1]) return idParamMatch[1];

  const dPathMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
  if (dPathMatch?.[1]) return dPathMatch[1];

  return null;
}

/**
 * Tự động chuyển đổi link chia sẻ Google Drive sang link ảnh CDN hiển thị trực tiếp,
 * đồng thời giữ nguyên các đường dẫn ảnh nội bộ (/images/products/*.webp).
 */
export function resolveProductImageUrl(
  rawUrl: string | null | undefined,
  fallback = '/images/categories/lo-nuong-banh.webp',
): string {
  if (!rawUrl || !rawUrl.trim()) return fallback;
  const cleaned = rawUrl.trim();

  const driveId = extractGoogleDriveFileId(cleaned);
  if (driveId) {
    return `https://lh3.googleusercontent.com/d/${driveId}=w1000`;
  }

  return cleaned;
}

/**
 * Cung cấp URL dự phòng thứ cấp nếu ảnh Google Drive lh3 bị chặn hoặc chưa kịp cache
 */
export function getDriveFallbackImageUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  const driveId = extractGoogleDriveFileId(rawUrl);
  if (!driveId) return null;
  return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`;
}

/**
 * Trích xuất Google Spreadsheet ID từ cả chuỗi ID thuần hoặc nguyên đường link đầy đủ
 */
export function parseGoogleSheetId(input: string | null | undefined): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (!trimmed) return '';

  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{15,})/);
  if (match?.[1]) return match[1];

  if (/^[a-zA-Z0-9_-]{15,}$/.test(trimmed)) return trimmed;
  return '';
}

/**
 * Chuẩn hóa chuỗi tiếng Việt không dấu để tìm kiếm nhanh tên máy, mã SKU & thông số
 */
export function normalizeVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/**
 * Tạo nội dung tin nhắn hỏi báo giá chuẩn xác theo mã máy & quy cách khách đang xem
 */
export function buildProductInquiryText(
  product: Product,
  selectedVariant?: ProductVariant | null,
): string {
  const sku = selectedVariant?.sku || product.sku;
  const variantInfo = selectedVariant ? ` (${selectedVariant.label})` : '';
  return `Xin chào TH VINA FOODS, tôi cần tư vấn & nhận báo giá thiết bị: ${product.name}${variantInfo} — Mã: ${sku} (${product.voltage}, ${product.powerLabel}).`;
}

/**
 * Tạo đường dẫn mở Zalo trực tiếp
 */
export function buildZaloUrl(zaloPhone: string): string {
  const digits = zaloPhone.replace(/\D/g, '');
  return `https://zalo.me/${digits || '0917133702'}`;
}

/**
 * Tạo nội dung Phiếu Yêu Cầu Báo Giá Trọn Bộ định dạng chuẩn để gửi Zalo / Email / Sao chép
 */
export function buildBatchQuoteMessage(
  items: ResolvedQuoteItem[],
  stats: QuoteSummaryStats,
  meta: QuoteCustomerMeta,
  company: CompanyConfig,
): string {
  const lines: string[] = [
    `PHIẾU YÊU CẦU BÁO GIÁ THIẾT BỊ — ${company.shortBrand}`,
    '--------------------------------------------',
  ];

  if (meta.customerName.trim() || meta.customerPhone.trim() || meta.installLocation.trim()) {
    if (meta.customerName.trim()) lines.push(`• Khách hàng / Đơn vị: ${meta.customerName.trim()}`);
    if (meta.customerPhone.trim()) lines.push(`• SĐT liên hệ: ${meta.customerPhone.trim()}`);
    if (meta.installLocation.trim()) lines.push(`• Khu vực lắp đặt: ${meta.installLocation.trim()}`);
    lines.push('');
  }

  lines.push(`DANH SÁCH THIẾT BỊ CẦN BÁO GIÁ (${stats.totalUnits} máy):`);
  items.forEach((item, idx) => {
    const variantSuffix = item.variantLabel ? ` (${item.variantLabel})` : '';
    const pInfo = formatProductPrice(item.price, company.priceDefaultLabel);
    const priceSuffix = pInfo.isContact ? '' : ` — Đơn giá: ${pInfo.text}`;
    lines.push(
      `${idx + 1}. [${item.sku}] ${item.name}${variantSuffix} | SL: ${String(
        item.quantity,
      ).padStart(2, '0')} | ${item.voltage} · ${item.powerLabel}${priceSuffix}`,
    );
  });

  lines.push('');
  lines.push('TỔNG HỢP HẠ TẦNG KỸ THUẬT & DỰ TOÁN:');
  lines.push(`• Tổng công suất điện danh định: ${stats.totalPowerKw} kW`);
  if (stats.requires3Phase) {
    lines.push(
      `• Hạ tầng điện: Có ${stats.strict380vCount} máy bắt buộc dùng điện 3 pha (380V)`,
    );
  } else if (stats.highSinglePhaseLoad) {
    lines.push(
      '• Hạ tầng điện: Dùng được điện 1 pha 220V (Tổng tải >= 12kW nên chia lộ aptomat riêng hoặc dùng 3 pha)',
    );
  } else {
    lines.push('• Hạ tầng điện: Tương thích 100% điện dân dụng 220V');
  }

  if (stats.knownSubtotalVnd > 0) {
    const formattedSub = `${new Intl.NumberFormat('vi-VN').format(
      Math.round(stats.knownSubtotalVnd),
    )} ₫`;
    if (stats.unpricedUnitsCount > 0) {
      lines.push(
        `• Tạm tính (${stats.pricedUnitsCount} máy đã niêm yết): ${formattedSub} (+ ${stats.unpricedUnitsCount} máy chờ báo giá)`,
      );
    } else {
      lines.push(`• Tổng dự toán niêm yết: ${formattedSub}`);
    }
  } else {
    lines.push('• Báo giá: Nhờ công ty báo giá chiết khấu trọn bộ & chi phí vận chuyển lắp đặt.');
  }

  if (meta.note.trim()) {
    lines.push(`• Ghi chú thêm: ${meta.note.trim()}`);
  }

  return lines.join('\n');
}

/**
 * Tạo link gửi Email yêu cầu báo giá kèm sẵn tiêu đề & danh sách máy
 */
export function buildQuoteMailtoUrl(
  items: ResolvedQuoteItem[],
  stats: QuoteSummaryStats,
  meta: QuoteCustomerMeta,
  company: CompanyConfig,
): string {
  const customerTag = meta.customerName.trim() ? ` - ${meta.customerName.trim()}` : '';
  const subject = `[Yêu cầu báo giá] ${stats.totalUnits} thiết bị (${stats.totalPowerKw} kW)${customerTag}`;
  const body = buildBatchQuoteMessage(items, stats, meta, company);
  return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    body,
  )}`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Mở cửa sổ In / Lưu PDF Phiếu Yêu Cầu Báo Giá chuẩn A4 doanh nghiệp (B2B / B2C)
 */
export function openPrintableQuoteSheet(
  items: ResolvedQuoteItem[],
  stats: QuoteSummaryStats,
  meta: QuoteCustomerMeta,
  company: CompanyConfig,
): void {
  if (typeof window === 'undefined') return;
  const printWin = window.open('', '_blank', 'noopener=no,width=980,height=820');
  if (!printWin) return;

  const dateStr = new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  const rowsHtml = items
    .map((item, idx) => {
      const pInfo = formatProductPrice(item.price, company.priceDefaultLabel);
      const variantHtml = item.variantLabel
        ? `<div style="color:#B84814;font-size:11px;margin-top:2px;">Cấu hình: ${escapeHtml(
            item.variantLabel,
          )}</div>`
        : '';
      return `
        <tr>
          <td style="text-align:center;font-family:monospace;">${String(idx + 1).padStart(2, '0')}</td>
          <td style="font-family:monospace;font-weight:700;">${escapeHtml(item.sku)}</td>
          <td>
            <div style="font-weight:700;">${escapeHtml(item.name)}</div>
            ${variantHtml}
            <div style="color:#5A564F;font-size:11px;margin-top:2px;">KT: ${escapeHtml(
              item.dimensions,
            )} · ${escapeHtml(item.capacityLabel)}</div>
          </td>
          <td style="text-align:center;font-family:monospace;">${escapeHtml(item.voltage)}</td>
          <td style="text-align:right;font-family:monospace;">${item.powerKw} kW</td>
          <td style="text-align:center;font-family:monospace;font-weight:700;">${item.quantity}</td>
          <td style="text-align:right;font-weight:700;color:#B84814;">${escapeHtml(pInfo.text)}</td>
        </tr>`;
    })
    .join('');

  const infraNote = stats.requires3Phase
    ? `Có ${stats.strict380vCount} máy yêu cầu nguồn điện công nghiệp 3 pha (380V).`
    : stats.highSinglePhaseLoad
      ? 'Tất cả máy tương thích điện 220V (Tổng tải >= 12kW: khuyến nghị chia lộ CB độc lập hoặc cấp nguồn 3 pha).'
      : 'Tất cả thiết bị tương thích 100% điện dân dụng 1 pha 220V.';

  const customerBlock =
    meta.customerName || meta.customerPhone || meta.installLocation || meta.note
      ? `<div style="margin-top:16px;padding:12px 16px;background:#F6F3EC;border:1px solid #D4CDC0;font-size:12px;">
          <strong>THÔNG TIN NGƯỜI YÊU CẦU BÁO GIÁ:</strong><br/>
          ${meta.customerName ? `Đơn vị / Người nhận: <strong>${escapeHtml(meta.customerName)}</strong> &nbsp;·&nbsp; ` : ''}
          ${meta.customerPhone ? `SĐT: <strong>${escapeHtml(meta.customerPhone)}</strong> &nbsp;·&nbsp; ` : ''}
          ${meta.installLocation ? `Địa điểm lắp đặt: <strong>${escapeHtml(meta.installLocation)}</strong>` : ''}
          ${meta.note ? `<div style="margin-top:4px;">Ghi chú: ${escapeHtml(meta.note)}</div>` : ''}
        </div>`
      : '';

  const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>Phiếu Yêu Cầu Báo Giá - ${escapeHtml(company.shortBrand)}</title>
  <style>
    body { font-family: "Segoe UI", Arial, sans-serif; color: #24160E; margin: 28px; line-height: 1.45; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #24160E; padding-bottom: 14px; }
    .brand { font-size: 20px; font-weight: 800; letter-spacing: 0.02em; }
    .sub { font-size: 12px; color: #625246; margin-top: 3px; }
    table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 12px; }
    th { background: #24160E; color: #FBF9F3; text-align: left; padding: 9px 10px; font-size: 11px; text-transform: uppercase; }
    td { border-bottom: 1px solid #E6DEC8; padding: 10px; vertical-align: top; }
    .summary { margin-top: 18px; display: flex; justify-content: space-between; gap: 16px; border: 1px solid #24160E; border-radius: 12px; padding: 14px 16px; background: #FBF9F3; font-size: 12.5px; }
    .offices { margin-top: 22px; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; font-size: 11.5px; color: #625246; border-top: 1px solid #E6DEC8; padding-top: 14px; }
    @media print { .no-print { display: none; } body { margin: 12mm; } }
  </style>
</head>
<body>
  <div class="no-print" style="margin-bottom:16px;display:flex;justify-content:flex-end;gap:8px;">
    <button onclick="window.print()" style="background:#F2C96B;color:#24160E;border:0;border-radius:999px;padding:9px 20px;font-weight:700;cursor:pointer;">In hoặc Lưu PDF</button>
  </div>
  <div class="header">
    <div>
      <div class="brand">${escapeHtml(company.companyName)}</div>
      <div class="sub">${escapeHtml(company.internationalName)} · Mã số thuế: <strong>${escapeHtml(company.taxCode)}</strong></div>
      <div class="sub">Hotline / Zalo báo giá: <strong>${escapeHtml(company.hotlineDisplay)}</strong></div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:16px;font-weight:800;color:#1F4368;">PHIẾU YÊU CẦU BÁO GIÁ</div>
      <div class="sub">Ngày lập: ${escapeHtml(dateStr)}</div>
    </div>
  </div>
  ${customerBlock}
  <table>
    <thead>
      <tr>
        <th style="width:36px;text-align:center;">STT</th>
        <th style="width:105px;">Mã SKU</th>
        <th>Tên thiết bị &amp; Quy cách</th>
        <th style="width:85px;text-align:center;">Điện áp</th>
        <th style="width:76px;text-align:right;">Công suất</th>
        <th style="width:44px;text-align:center;">SL</th>
        <th style="width:130px;text-align:right;">Đơn giá / Trạng thái</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="summary">
    <div>
      <div><strong>Khuyến nghị hạ tầng điện mặt bằng:</strong> ${escapeHtml(infraNote)}</div>
      <div style="color:#5A564F;font-size:11.5px;margin-top:4px;">Quý khách gửi phiếu này qua Zalo <strong>${escapeHtml(company.hotlineDisplay)}</strong> để nhận mức chiết khấu dự án tốt nhất.</div>
    </div>
    <div style="text-align:right;min-width:210px;">
      <div>Tổng số lượng: <strong>${stats.totalUnits} thiết bị</strong></div>
      <div>Tổng tải điện danh định: <strong>${stats.totalPowerKw} kW</strong></div>
    </div>
  </div>
  <div class="offices">
    ${company.offices
      .map(
        (o) =>
          `<div><strong>${escapeHtml(o.title)} (MST: ${escapeHtml(o.taxCode)})</strong><br/>${escapeHtml(
            o.address,
          )}</div>`,
      )
      .join('')}
  </div>
</body>
</html>`;

  printWin.document.open();
  printWin.document.write(html);
  printWin.document.close();
}
