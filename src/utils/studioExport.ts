import type { CompanyConfig, Product } from '@/types/catalog';

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Tải xuống file products.json định dạng chuẩn để backup hoặc commit thủ công
 */
export function downloadProductsJson(products: Product[]): void {
  const content = `${JSON.stringify(products, null, 2)}\n`;
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  triggerBlobDownload(blob, 'products.json');
}

/**
 * Xuất file CSV chuẩn UTF-8 BOM (khớp 100% cấu trúc 16 cột của TH_VINA_FOODS_Catalog_Master.xlsx)
 * để chủ doanh nghiệp File -> Import thẳng lên Tab San_Pham của Google Sheets.
 */
export function downloadGoogleSheetsProductsCsv(products: Product[]): void {
  const headers = [
    'id',
    'sku',
    'name',
    'categoryId',
    'price',
    'status',
    'featured',
    'voltage',
    'powerKw',
    'powerLabel',
    'dimensions',
    'capacityLabel',
    'image',
    'highlights',
    'specsText',
    'useCases',
  ];

  const viDescriptions = [
    'Mã Định Danh (ID duy nhất)',
    'Mã Sản Phẩm (SKU)',
    'Tên Thiết Bị Hiển Thị',
    'Mã Danh Mục (1 trong 12 nhóm)',
    'Giá Bán (Để trống = Liên hệ báo giá)',
    'Trạng Thái (active / hidden / deleted)',
    'Nổi Bật (TRUE / FALSE)',
    'Nguồn Điện (220V / 380V / 220V/380V / Gas + 220V)',
    'Công Suất Số (kW - để cộng tải điện)',
    'Nhãn Công Suất Hiển Thị',
    'Kích Thước (Ngang × Sâu × Cao)',
    'Năng Suất / Quy Cách Chính',
    'Đường Dẫn Ảnh (hoặc Link Google Drive)',
    'Điểm Nổi Bật (ngăn cách bằng dấu | )',
    'Thông Số Chi Tiết (Tên: Giá trị | ...)',
    'Nhóm Khách Hàng (cách dấu phẩy)',
  ];

  const lines: string[] = [
    headers.map(escapeCsvCell).join(','),
    viDescriptions.map(escapeCsvCell).join(','),
  ];

  for (const p of products) {
    const specsStr = (p.specs || []).map((s) => `${s.label}: ${s.value}`).join(' | ');
    const highlightsStr = (p.highlights || []).join(' | ');
    const useCasesStr = (p.useCases || []).join(', ');
    const row = [
      p.id,
      p.sku,
      p.name,
      p.categoryId,
      p.price === null || p.price === undefined ? '' : String(p.price),
      p.status || 'active',
      p.featured ? 'TRUE' : 'FALSE',
      p.voltage,
      p.powerKw,
      p.powerLabel,
      p.dimensions,
      p.capacityLabel,
      p.image,
      highlightsStr,
      specsStr,
      useCasesStr,
    ];
    lines.push(row.map(escapeCsvCell).join(','));
  }

  // Thêm BOM \uFEFF để Excel & Google Sheets nhận diện tiếng Việt UTF-8 không lỗi font
  const csvContent = `\uFEFF${lines.join('\r\n')}\r\n`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  triggerBlobDownload(blob, 'th_vina_foods_san_pham.csv');
}

/**
 * Lưu trực tiếp danh sách sản phẩm & cấu hình công ty xuống đĩa cứng (src/data/*.json) qua Vite Dev API
 */
export async function saveCatalogToDiskDev(payload: {
  products: Product[];
  company: CompanyConfig;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/__studio/save-catalog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return (await res.json()) as { ok: boolean; error?: string };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Không kết nối được máy chủ Vite Dev.',
    };
  }
}

/**
 * Tải file ảnh từ máy tính vào thẳng thư mục public/images/products/ qua Vite Dev API
 */
export async function uploadProductImageToDiskDev(
  file: File,
  preferredSlug: string,
): Promise<{ ok: boolean; publicPath?: string; error?: string }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Không đọc được file ảnh.'));
    reader.readAsDataURL(file);
  });

  try {
    const res = await fetch('/__studio/upload-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: preferredSlug || file.name,
        dataUrl,
      }),
    });
    return (await res.json()) as { ok: boolean; publicPath?: string; error?: string };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Lỗi tải ảnh lên thư mục dự án.',
    };
  }
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
