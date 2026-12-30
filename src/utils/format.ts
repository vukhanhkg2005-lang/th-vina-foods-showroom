import type { Product, ProductVariant } from '@/types/catalog';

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
