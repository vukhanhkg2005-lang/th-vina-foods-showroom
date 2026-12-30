import baselineCategoriesData from '@/data/categories.json';
import baselineCompanyData from '@/data/company.json';
import baselineProductsData from '@/data/products.json';
import type {
  Category,
  CompanyConfig,
  Product,
  ProductSpec,
  ProductStatus,
  UseCaseTag,
  VoltageType,
} from '@/types/catalog';
import { normalizeVietnamese, parseGoogleSheetId, resolveProductImageUrl } from '@/utils/format';

export type SyncState = 'baseline' | 'syncing' | 'synced' | 'cached' | 'error';

export interface CatalogSnapshot {
  company: CompanyConfig;
  categories: Category[];
  products: Product[];
  syncState: SyncState;
  lastSyncedAt: string | null;
  activeSheetId: string;
  errorMessage?: string;
}

const CACHE_STORAGE_KEY = 'th_vina_foods_catalog_cache_v1';
const CUSTOM_SHEET_ID_KEY = 'th_vina_foods_sheet_id_v1';

export const BASELINE_CATEGORIES = baselineCategoriesData as Category[];
export const BASELINE_COMPANY = baselineCompanyData as CompanyConfig;
export const BASELINE_PRODUCTS = baselineProductsData as Product[];

const VALID_CATEGORY_IDS = new Set(BASELINE_CATEGORIES.map((c) => c.id));
const VALID_USE_CASES = new Set<UseCaseTag>([
  'tiem-banh-ngot',
  'xuong-banh-mi',
  'cafe-tra-sua',
  'bep-nha-hang',
  'banh-bao-thuc-pham',
]);

/**
 * Bộ phân tích CSV chuẩn RFC-4180 (xử lý đầy đủ dấu ngoặc kép, dấu phẩy và xuống dòng trong ô)
 */
export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  const text = csvText.replace(/^\uFEFF/, '');

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentCell.trim());
        currentCell = '';
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentCell.trim());
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        currentRow.push(currentCell.trim());
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
      } else {
        currentCell += ch;
      }
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    rows.push(currentRow);
  }

  return rows.filter((r) => r.some((cell) => cell.length > 0));
}

function slugify(value: string): string {
  return normalizeVietnamese(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeVoltage(raw: string | undefined, fallback: VoltageType = '220V'): VoltageType {
  if (!raw) return fallback;
  const v = raw.trim();
  if (/gas/i.test(v)) return 'Gas + 220V';
  if (/220.*380|380.*220/i.test(v)) return '220V/380V';
  if (/380/.test(v)) return '380V';
  if (/c[oơ]|tay|th[uủ]\s*c[oô]ng/i.test(v)) return 'Cơ (Thủ công)';
  if (/220/.test(v)) return '220V';
  return fallback;
}

function normalizeStatus(raw: string | undefined): ProductStatus {
  if (!raw) return 'active';
  const s = normalizeVietnamese(raw);
  if (['hidden', 'an', 'tam an', 'het hang', 'off', 'false', '0'].includes(s)) {
    return 'hidden';
  }
  if (['deleted', 'xoa', 'da xoa'].includes(s)) {
    return 'deleted';
  }
  return 'active';
}

function parseSpecsText(raw: string | undefined, fallback: ProductSpec[]): ProductSpec[] {
  if (!raw || !raw.trim()) return fallback;
  const parts = raw
    .split('|')
    .map((item) => item.trim())
    .filter(Boolean);

  const parsed: ProductSpec[] = [];
  for (const part of parts) {
    const colonIdx = part.indexOf(':');
    if (colonIdx > 0) {
      const label = part.slice(0, colonIdx).trim();
      const value = part.slice(colonIdx + 1).trim();
      if (label && value) {
        parsed.push({ label, value });
      }
    }
  }
  return parsed.length > 0 ? parsed : fallback;
}

function parseHighlightsText(raw: string | undefined, fallback: string[]): string[] {
  if (!raw || !raw.trim()) return fallback;
  const list = raw
    .split('|')
    .map((x) => x.trim())
    .filter(Boolean);
  return list.length > 0 ? list : fallback;
}

function parseUseCasesText(raw: string | undefined, fallback: UseCaseTag[]): UseCaseTag[] {
  if (!raw || !raw.trim()) return fallback;
  const tags = raw
    .split(/[,|]/)
    .map((x) => x.trim() as UseCaseTag)
    .filter((x) => VALID_USE_CASES.has(x));
  return tags.length > 0 ? tags : fallback;
}

/**
 * Gộp dữ liệu từ Tab San_Pham của Google Sheets với dữ liệu giàu chi tiết của Baseline JSON
 */
export function mergeSheetProducts(csvText: string, baseline: Product[]): Product[] | null {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return null;

  const headers = rows[0].map((h) => h.trim());
  const colIndex = new Map<string, number>();
  headers.forEach((h, idx) => colIndex.set(h.toLowerCase(), idx));

  if (!colIndex.has('name') && !colIndex.has('sku') && !colIndex.has('id')) {
    return null;
  }

  const getCell = (row: string[], key: string): string => {
    const idx = colIndex.get(key.toLowerCase());
    return idx !== undefined && idx < row.length ? row[idx].trim() : '';
  };

  const baselineById = new Map<string, Product>();
  const baselineBySku = new Map<string, Product>();
  for (const item of baseline) {
    baselineById.set(item.id.toLowerCase(), item);
    baselineBySku.set(item.sku.toLowerCase(), item);
  }

  const merged: Product[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const rawId = getCell(row, 'id');
    const rawSku = getCell(row, 'sku');
    const rawName = getCell(row, 'name');

    // Bỏ qua dòng mô tả tiêu đề tiếng Việt (dòng 2 trong file mẫu Excel)
    if (
      rawId.toLowerCase().includes('mã định danh') ||
      rawName.toLowerCase().includes('tên thiết bị hiển thị')
    ) {
      continue;
    }

    if (!rawName && !rawSku && !rawId) continue;

    const baseMatch =
      (rawId ? baselineById.get(rawId.toLowerCase()) : undefined) ||
      (rawSku ? baselineBySku.get(rawSku.toLowerCase()) : undefined);

    const status = normalizeStatus(getCell(row, 'status'));
    if (status !== 'active') {
      continue;
    }

    const id = rawId || baseMatch?.id || slugify(`${rawName}-${rawSku || r}`);
    const sku = rawSku || baseMatch?.sku || `TH-${String(r).padStart(3, '0')}`;
    const name = rawName || baseMatch?.name || sku;

    const rawCat = getCell(row, 'categoryId') || getCell(row, 'category_id');
    const categoryId = VALID_CATEGORY_IDS.has(rawCat)
      ? rawCat
      : baseMatch?.categoryId || 'lo-nuong-banh';

    const rawPrice = getCell(row, 'price');
    const price: string | number | null = rawPrice ? rawPrice : null;

    const rawFeatured = getCell(row, 'featured');
    const featured = rawFeatured
      ? ['true', '1', 'yes', 'co', 'có'].includes(normalizeVietnamese(rawFeatured))
      : Boolean(baseMatch?.featured);

    const voltage = normalizeVoltage(getCell(row, 'voltage'), baseMatch?.voltage || '220V');

    const rawPowerKw = Number.parseFloat(getCell(row, 'powerKw').replace(',', '.'));
    const powerKw = Number.isFinite(rawPowerKw) ? rawPowerKw : (baseMatch?.powerKw ?? 0);

    const powerLabel =
      getCell(row, 'powerLabel') ||
      baseMatch?.powerLabel ||
      (powerKw > 0 ? `${powerKw} kW` : voltage);

    const dimensions = getCell(row, 'dimensions') || baseMatch?.dimensions || 'Đang cập nhật';
    const capacityLabel =
      getCell(row, 'capacityLabel') || baseMatch?.capacityLabel || 'Tiêu chuẩn công nghiệp';

    const rawImage = getCell(row, 'image') || getCell(row, 'image_url');
    const fallbackImg =
      baseMatch?.image || `/images/categories/${categoryId}.webp`;
    const image = resolveProductImageUrl(rawImage || baseMatch?.image, fallbackImg);

    const highlights = parseHighlightsText(
      getCell(row, 'highlights'),
      baseMatch?.highlights || ['Thiết bị chuẩn công nghiệp phân phối bởi TH VINA FOODS'],
    );

    const specs = parseSpecsText(
      getCell(row, 'specsText') || getCell(row, 'specs'),
      baseMatch?.specs || [
        { label: 'Mã sản phẩm', value: sku },
        { label: 'Nguồn điện', value: voltage },
        { label: 'Công suất', value: powerLabel },
        { label: 'Kích thước', value: dimensions },
      ],
    );

    const useCases = parseUseCasesText(
      getCell(row, 'useCases'),
      baseMatch?.useCases || ['tiem-banh-ngot'],
    );

    merged.push({
      ...baseMatch,
      id,
      sku,
      name,
      categoryId,
      price,
      status: 'active',
      featured,
      image,
      voltage,
      powerKw,
      powerLabel,
      dimensions,
      capacityLabel,
      highlights,
      specs,
      useCases,
    });
  }

  return merged.length > 0 ? merged : null;
}

/**
 * Gộp dữ liệu từ Tab Cau_Hinh_Cong_Ty của Google Sheets vào CompanyConfig
 */
export function mergeSheetCompany(csvText: string, baseline: CompanyConfig): CompanyConfig {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return baseline;

  const kv = new Map<string, string>();
  for (let i = 1; i < rows.length; i++) {
    const key = rows[i][0]?.trim();
    const val = rows[i][1]?.trim();
    if (!key || key.toLowerCase().includes('khóa cấu hình')) continue;
    if (val) kv.set(key, val);
  }

  const nextOffices = baseline.offices.map((office) => {
    if (office.id === 'hcm-hq' && kv.get('addressHcm')) {
      return { ...office, address: kv.get('addressHcm')! };
    }
    if (office.id === 'hn-rep' && kv.get('addressHn')) {
      return { ...office, address: kv.get('addressHn')! };
    }
    return office;
  });

  return {
    ...baseline,
    companyName: kv.get('companyName') || baseline.companyName,
    internationalName: kv.get('internationalName') || baseline.internationalName,
    taxCode: kv.get('taxCode') || baseline.taxCode,
    hotline: (kv.get('hotline') || baseline.hotline).replace(/\s+/g, ''),
    hotlineDisplay: kv.get('hotlineDisplay') || kv.get('hotline') || baseline.hotlineDisplay,
    zaloPhone: (kv.get('zaloPhone') || kv.get('hotline') || baseline.zaloPhone).replace(/\s+/g, ''),
    email: kv.get('email') || baseline.email,
    workingHours: kv.get('workingHours') || baseline.workingHours,
    priceDefaultLabel: kv.get('priceDefaultLabel') || baseline.priceDefaultLabel,
    offices: nextOffices,
  };
}

/**
 * Xác định Sheet ID đang được cấu hình (ưu tiên URL query ?sheet= -> LocalStorage -> .env -> company.json)
 */
export function getConfiguredSheetId(): string {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = parseGoogleSheetId(params.get('sheet'));
    if (fromQuery) {
      window.localStorage.setItem(CUSTOM_SHEET_ID_KEY, fromQuery);
      return fromQuery;
    }

    const fromStorage = parseGoogleSheetId(window.localStorage.getItem(CUSTOM_SHEET_ID_KEY));
    if (fromStorage) return fromStorage;
  }

  const fromEnv = parseGoogleSheetId(import.meta.env.VITE_GOOGLE_SHEET_ID);
  if (fromEnv) return fromEnv;

  return parseGoogleSheetId(BASELINE_COMPANY.googleSheetId);
}

export function saveCustomSheetId(rawInput: string): string {
  const parsed = parseGoogleSheetId(rawInput);
  if (typeof window !== 'undefined') {
    if (parsed) {
      window.localStorage.setItem(CUSTOM_SHEET_ID_KEY, parsed);
    } else {
      window.localStorage.removeItem(CUSTOM_SHEET_ID_KEY);
      window.localStorage.removeItem(CACHE_STORAGE_KEY);
    }
  }
  return parsed;
}

export function loadCachedCatalog(sheetId: string): {
  products: Product[];
  company: CompanyConfig;
  syncedAt: string;
} | null {
  if (typeof window === 'undefined' || !sheetId) return null;
  try {
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      sheetId: string;
      syncedAt: string;
      products: Product[];
      company: CompanyConfig;
    };
    if (parsed.sheetId === sheetId && Array.isArray(parsed.products) && parsed.products.length > 0) {
      return {
        products: parsed.products,
        company: parsed.company || BASELINE_COMPANY,
        syncedAt: parsed.syncedAt,
      };
    }
  } catch {
    // Bỏ qua cache lỗi, giữ nguyên baseline an toàn
  }
  return null;
}

async function fetchSheetTabCsv(sheetId: string, tabName: string, signal?: AbortSignal): Promise<string> {
  const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(
    sheetId,
  )}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tabName)}&_ts=${Date.now()}`;

  const response = await fetch(url, { signal, cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Không đọc được tab "${tabName}" (HTTP ${response.status}).`);
  }
  const text = await response.text();
  if (text.trim().startsWith('<!DOCTYPE html') || text.includes('accounts.google.com')) {
    throw new Error(
      'File Google Sheets chưa bật chế độ chia sẻ công khai "Bất kỳ ai có liên kết đều có thể XEM".',
    );
  }
  return text;
}

export async function syncFromGoogleSheets(
  sheetId: string,
  signal?: AbortSignal,
): Promise<{ products: Product[]; company: CompanyConfig; syncedAt: string }> {
  const productsTab = import.meta.env.VITE_GOOGLE_SHEET_PRODUCTS_TAB || 'San_Pham';
  const companyTab = import.meta.env.VITE_GOOGLE_SHEET_COMPANY_TAB || 'Cau_Hinh_Cong_Ty';

  const [productsCsv, companyCsv] = await Promise.all([
    fetchSheetTabCsv(sheetId, productsTab, signal),
    fetchSheetTabCsv(sheetId, companyTab, signal).catch(() => ''),
  ]);

  const mergedProducts = mergeSheetProducts(productsCsv, BASELINE_PRODUCTS);
  if (!mergedProducts) {
    throw new Error(
      `Tab "${productsTab}" không có dữ liệu hợp lệ. Website đang giữ nguyên 70 thiết bị gốc an toàn.`,
    );
  }

  const mergedCompany = companyCsv
    ? mergeSheetCompany(companyCsv, BASELINE_COMPANY)
    : BASELINE_COMPANY;

  const syncedAt = new Date().toISOString();

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        CACHE_STORAGE_KEY,
        JSON.stringify({
          sheetId,
          syncedAt,
          products: mergedProducts,
          company: mergedCompany,
        }),
      );
    } catch {
      // Storage quota full — vẫn trả về dữ liệu mới bình thường
    }
  }

  return { products: mergedProducts, company: mergedCompany, syncedAt };
}
