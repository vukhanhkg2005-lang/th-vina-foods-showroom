export type VoltageType = '220V' | '380V' | '220V/380V' | 'Gas + 220V' | 'Cơ (Thủ công)';

export type UseCaseTag =
  | 'tiem-banh-ngot'
  | 'xuong-banh-mi'
  | 'cafe-tra-sua'
  | 'bep-nha-hang'
  | 'banh-bao-thuc-pham';

export type ProductStatus = 'active' | 'hidden' | 'deleted';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  sku?: string;
  price?: number | string | null;
  powerKw?: number;
  voltage?: VoltageType;
  dimensions?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  /** Mặc định null / "" -> hiển thị "Liên hệ nhận báo giá"; điền số hoặc chuỗi -> hiển thị giá */
  price: number | string | null;
  status: ProductStatus;
  featured?: boolean;
  heroOrder?: number;
  image: string;
  voltage: VoltageType;
  powerKw: number;
  powerLabel: string;
  dimensions: string;
  capacityLabel: string;
  origin?: string;
  colorSwatches?: string[];
  useCases: UseCaseTag[];
  highlights: string[];
  specs: ProductSpec[];
  variants?: ProductVariant[];
}

export interface Category {
  id: string;
  order: number;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  image: string;
  accentBadge: string;
  defaultUseCases: UseCaseTag[];
}

export interface OfficeLocation {
  id: string;
  title: string;
  taxCode: string;
  address: string;
  region: 'Miền Nam' | 'Miền Bắc';
  mapQuery: string;
}

export interface QuoteTrayEntry {
  key: string;
  productId: string;
  variantId?: string;
  variantLabel?: string;
  quantity: number;
}

export interface ResolvedQuoteItem extends QuoteTrayEntry {
  sku: string;
  name: string;
  image: string;
  categoryId: string;
  voltage: VoltageType;
  powerKw: number;
  powerLabel: string;
  dimensions: string;
  capacityLabel: string;
  price: number | string | null;
}

export interface QuoteCustomerMeta {
  customerName: string;
  customerPhone: string;
  installLocation: string;
  note: string;
}

export interface CompanyConfig {
  companyName: string;
  internationalName: string;
  shortBrand: string;
  taxCode: string;
  legalRepresentative: string;
  tagline: string;
  hotline: string;
  hotlineDisplay: string;
  zaloPhone: string;
  email: string;
  workingHours: string;
  priceDefaultLabel: string;
  googleSheetId: string;
  offices: OfficeLocation[];
  telemetryMetrics: {
    value: string;
    unit: string;
    label: string;
    detail: string;
  }[];
}
