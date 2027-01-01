import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Building2,
  Check,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  HardDriveDownload,
  ImagePlus,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Unplug,
  X,
} from 'lucide-react';
import { ProductImage } from '@/components/common/ProductImage';
import type { SyncState } from '@/services/sheetSync';
import type {
  Category,
  CompanyConfig,
  Product,
  ProductSpec,
  ProductStatus,
  VoltageType,
} from '@/types/catalog';
import { formatProductPrice, normalizeVietnamese } from '@/utils/format';
import {
  downloadGoogleSheetsProductsCsv,
  downloadProductsJson,
  saveCatalogToDiskDev,
  uploadProductImageToDiskDev,
} from '@/utils/studioExport';

interface LocalCatalogStudioProps {
  open: boolean;
  allProducts: Product[];
  categories: Category[];
  company: CompanyConfig;
  syncState: SyncState;
  activeSheetId: string;
  syncError?: string;
  onConnectSheet: (input: string) => Promise<boolean>;
  onDisconnectSheet: () => void;
  onRefreshSheet: () => Promise<void>;
  onClose: () => void;
  onApplyChanges: (nextProducts: Product[], nextCompany: CompanyConfig) => void;
}

type StudioTab = 'products' | 'company';

interface ProductFormState {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  priceText: string;
  voltage: VoltageType;
  powerKwText: string;
  powerLabel: string;
  dimensions: string;
  capacityLabel: string;
  image: string;
  featured: boolean;
  highlightsText: string;
  specsText: string;
}

const VOLTAGE_CHOICES: VoltageType[] = [
  '220V',
  '380V',
  '220V/380V',
  'Gas + 220V',
  'Cơ (Thủ công)',
];

function slugifyId(text: string): string {
  return normalizeVietnamese(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function productToForm(p: Product): ProductFormState {
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    categoryId: p.categoryId,
    priceText: p.price === null || p.price === undefined ? '' : String(p.price),
    voltage: p.voltage,
    powerKwText: String(p.powerKw ?? 0),
    powerLabel: p.powerLabel,
    dimensions: p.dimensions,
    capacityLabel: p.capacityLabel,
    image: p.image,
    featured: Boolean(p.featured),
    highlightsText: (p.highlights || []).join('\n'),
    specsText: (p.specs || []).map((s) => `${s.label}: ${s.value}`).join('\n'),
  };
}

function createBlankForm(defaultCategoryId: string): ProductFormState {
  return {
    id: '',
    sku: '',
    name: '',
    categoryId: defaultCategoryId,
    priceText: '',
    voltage: '220V',
    powerKwText: '1.5',
    powerLabel: '1.5 kW',
    dimensions: '600 × 500 × 800 mm',
    capacityLabel: 'Tiêu chuẩn công nghiệp',
    image: `/images/categories/${defaultCategoryId}.webp`,
    featured: false,
    highlightsText: 'Thép không gỉ Inox bền bỉ, an toàn vệ sinh thực phẩm\nBảo hành kỹ thuật chính hãng TH VINA FOODS',
    specsText: 'Nguồn điện: 220V / 50Hz\nChất liệu: Inox cao cấp',
  };
}

export function LocalCatalogStudio({
  open,
  allProducts,
  categories,
  company,
  syncState,
  activeSheetId,
  syncError,
  onConnectSheet,
  onDisconnectSheet,
  onRefreshSheet,
  onClose,
  onApplyChanges,
}: LocalCatalogStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [editingMode, setEditingMode] = useState<'none' | 'create' | 'edit'>('none');
  const [form, setForm] = useState<ProductFormState>(() =>
    createBlankForm(categories[0]?.id || 'lo-nuong-banh'),
  );
  const [companyDraft, setCompanyDraft] = useState<CompanyConfig>(company);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusToast, setStatusToast] = useState<string>('');
  const [savingDisk, setSavingDisk] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [sheetUrlInput, setSheetUrlInput] = useState(activeSheetId);

  useEffect(() => {
    setSheetUrlInput(activeSheetId);
  }, [activeSheetId]);

  useEffect(() => {
    setCompanyDraft(company);
  }, [company]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingMode !== 'none') setEditingMode('none');
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [editingMode, onClose, open]);

  const showToast = (msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => setStatusToast(''), 3400);
  };

  const filteredList = useMemo(() => {
    const q = normalizeVietnamese(searchQuery);
    return allProducts.filter((item) => {
      if (catFilter !== 'all' && item.categoryId !== catFilter) return false;
      if (q) {
        const hay = normalizeVietnamese(`${item.name} ${item.sku} ${item.id}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allProducts, catFilter, searchQuery]);

  const handleOpenCreate = () => {
    const defaultCat = catFilter !== 'all' ? catFilter : categories[0]?.id || 'lo-nuong-banh';
    setForm(createBlankForm(defaultCat));
    setEditingMode('create');
  };

  const handleOpenEdit = (item: Product) => {
    setForm(productToForm(item));
    setEditingMode('edit');
  };

  const handleUploadLocalFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    const preferredSlug =
      form.id || slugifyId(form.name || form.sku || file.name) || `th-vina-${Date.now()}`;
    const res = await uploadProductImageToDiskDev(file, preferredSlug);
    setUploadingImg(false);
    if (res.ok && res.publicPath) {
      setForm((prev) => ({ ...prev, image: res.publicPath! }));
      showToast(`✓ Đã chép ảnh vào ${res.publicPath}`);
    } else {
      showToast(res.error || 'Không tải được ảnh lên thư mục public.');
    }
  };

  const handleSaveProductForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim()) {
      showToast('Vui lòng nhập đầy đủ Tên thiết bị và Mã SKU.');
      return;
    }

    const generatedId =
      form.id.trim() || slugifyId(`${form.name}-${form.sku}`) || `sp-${Date.now()}`;

    const parsedKw = Number.parseFloat(form.powerKwText.replace(',', '.'));
    const powerKw = Number.isFinite(parsedKw) ? parsedKw : 0;

    const highlights = form.highlightsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const specs: ProductSpec[] = form.specsText
      .split('\n')
      .map((line) => {
        const idx = line.indexOf(':');
        if (idx <= 0) return null;
        const label = line.slice(0, idx).trim();
        const value = line.slice(idx + 1).trim();
        return label && value ? { label, value } : null;
      })
      .filter((x): x is ProductSpec => Boolean(x));

    const rawPrice = form.priceText.trim();
    const digitsOnly = rawPrice.replace(/[.\s,₫đvnđVND]/gi, '');
    const priceValue: number | string | null = !rawPrice
      ? null
      : /^\d+$/.test(digitsOnly)
        ? Number(digitsOnly)
        : rawPrice;

    const existing = allProducts.find((p) => p.id === generatedId);

    const built: Product = {
      ...existing,
      id: generatedId,
      sku: form.sku.trim(),
      name: form.name.trim(),
      categoryId: form.categoryId,
      price: priceValue,
      status: existing?.status || 'active',
      featured: form.featured,
      image: form.image.trim() || `/images/categories/${form.categoryId}.webp`,
      voltage: form.voltage,
      powerKw,
      powerLabel: form.powerLabel.trim() || `${powerKw} kW`,
      dimensions: form.dimensions.trim() || 'Đang cập nhật',
      capacityLabel: form.capacityLabel.trim() || 'Tiêu chuẩn công nghiệp',
      useCases: existing?.useCases || ['tiem-banh-ngot'],
      highlights:
        highlights.length > 0
          ? highlights
          : ['Thiết bị chuẩn công nghiệp phân phối bởi TH VINA FOODS'],
      specs:
        specs.length > 0
          ? specs
          : [
              { label: 'Nguồn điện', value: form.voltage },
              { label: 'Công suất', value: form.powerLabel.trim() || `${powerKw} kW` },
            ],
    };

    let nextList: Product[];
    if (editingMode === 'create') {
      nextList = [built, ...allProducts.filter((p) => p.id !== generatedId)];
      showToast(`✓ Đã thêm mới "${built.name}" — bấm "Lưu vào mã nguồn" để ghi xuống ổ cứng.`);
    } else {
      nextList = allProducts.map((p) => (p.id === form.id ? built : p));
      showToast(`✓ Đã cập nhật "${built.name}" — bấm "Lưu vào mã nguồn" để ghi xuống ổ cứng.`);
    }

    onApplyChanges(nextList, companyDraft);
    setEditingMode('none');
  };

  const handleToggleVisibility = (target: Product) => {
    const nextStatus: ProductStatus = target.status === 'hidden' ? 'active' : 'hidden';
    const nextList = allProducts.map((p) =>
      p.id === target.id ? { ...p, status: nextStatus } : p,
    );
    onApplyChanges(nextList, companyDraft);
    showToast(
      nextStatus === 'hidden'
        ? `Đã tạm ẩn "${target.name}" khỏi giao diện khách xem.`
        : `Đã bật hiển thị lại "${target.name}".`,
    );
  };

  const handleDeleteConfirmed = (id: string) => {
    const target = allProducts.find((p) => p.id === id);
    const nextList = allProducts.filter((p) => p.id !== id);
    onApplyChanges(nextList, companyDraft);
    setConfirmDeleteId(null);
    showToast(`Đã xóa "${target?.name || id}" khỏi danh sách.`);
  };

  const handleSaveCompanyDraft = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyChanges(allProducts, companyDraft);
    showToast('✓ Đã áp dụng thông tin công ty mới lên giao diện.');
  };

  const handlePersistToDisk = async () => {
    setSavingDisk(true);
    const res = await saveCatalogToDiskDev({
      products: allProducts,
      company: companyDraft,
    });
    setSavingDisk(false);
    if (res.ok) {
      onApplyChanges(allProducts, companyDraft);
      showToast('✓ Đã lưu trực tiếp vào src/data/products.json & company.json trên máy!');
    } else {
      showToast(res.error || 'Lỗi khi ghi file xuống đĩa.');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="studio-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#24160E]/50"
          />

          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 flex h-dvh w-full max-w-6xl flex-col overflow-hidden border border-[#E6DEC8] bg-[#FBF9F3] text-[#24160E] shadow-2xl sm:h-[90dvh] sm:rounded-[32px]"
          >
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3B261A] bg-[#24160E] px-5 py-3.5 text-[#FBF9F3]">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-[#F2C96B] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#24160E]">
                  LOCAL STUDIO
                </span>
                <div>
                  <h2
                    id="studio-modal-title"
                    className="font-display text-sm font-bold text-[#FBF9F3] sm:text-base"
                  >
                    Quản Trị Danh Mục Trực Quan (Không cần đăng nhập — Chỉ mở trên máy của bạn)
                  </h2>
                  <p className="hidden text-[11px] text-[#CBBBA8] sm:block">
                    Công cụ này tự động bị gỡ bỏ hoàn toàn khi xuất bản website lên Internet cho khách hàng.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('products');
                    setEditingMode('none');
                  }}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    activeTab === 'products'
                      ? 'bg-[#F2C96B] text-[#24160E]'
                      : 'bg-white/10 text-[#FBF9F3] hover:bg-white/18'
                  }`}
                >
                  Sản phẩm ({allProducts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('company')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    activeTab === 'company'
                      ? 'bg-[#F2C96B] text-[#24160E]'
                      : 'bg-white/10 text-[#FBF9F3] hover:bg-white/18'
                  }`}
                >
                  <Building2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Hotline &amp; Công ty</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Đóng Local Catalog Studio"
                  className="ml-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/12 text-[#FBF9F3] hover:bg-[#F2C96B] hover:text-[#24160E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Toast Banner */}
            {statusToast && (
              <div
                aria-live="polite"
                className="border-b border-emerald-800/30 bg-emerald-950 px-5 py-2 text-xs font-medium text-emerald-300"
              >
                {statusToast}
              </div>
            )}

            {/* Main Scrollable Area */}
            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6"
            >
              {activeTab === 'company' ? (
                <form
                  onSubmit={handleSaveCompanyDraft}
                  className="mx-auto max-w-3xl space-y-4 border border-[#D4CDC0] bg-[#F7F4ED] p-6"
                >
                  <h3 className="font-display text-base font-bold text-[#141416]">
                    Cấu hình Thông tin Liên hệ &amp; Đồng bộ Google Sheets
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Tên pháp lý công ty
                      </label>
                      <input
                        type="text"
                        value={companyDraft.companyName}
                        onChange={(e) =>
                          setCompanyDraft({ ...companyDraft, companyName: e.target.value })
                        }
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Mã số thuế
                      </label>
                      <input
                        type="text"
                        value={companyDraft.taxCode}
                        onChange={(e) =>
                          setCompanyDraft({ ...companyDraft, taxCode: e.target.value })
                        }
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Số Hotline hiển thị (trên nút gọi)
                      </label>
                      <input
                        type="text"
                        value={companyDraft.hotlineDisplay}
                        onChange={(e) =>
                          setCompanyDraft({
                            ...companyDraft,
                            hotlineDisplay: e.target.value,
                            hotline: e.target.value.replace(/\s+/g, ''),
                          })
                        }
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Số Zalo nhận phiếu báo giá
                      </label>
                      <input
                        type="text"
                        value={companyDraft.zaloPhone}
                        onChange={(e) =>
                          setCompanyDraft({
                            ...companyDraft,
                            zaloPhone: e.target.value.replace(/\s+/g, ''),
                          })
                        }
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Email nhận báo giá B2B
                      </label>
                      <input
                        type="email"
                        value={companyDraft.email}
                        onChange={(e) =>
                          setCompanyDraft({ ...companyDraft, email: e.target.value })
                        }
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Nhãn hiển thị khi sản phẩm để trống giá
                      </label>
                      <input
                        type="text"
                        value={companyDraft.priceDefaultLabel}
                        onChange={(e) =>
                          setCompanyDraft({
                            ...companyDraft,
                            priceDefaultLabel: e.target.value,
                          })
                        }
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Google Sheet ID mặc định (Tùy chọn — để đồng bộ từ xa khi đưa web lên mạng)
                      </label>
                      <input
                        type="text"
                        value={companyDraft.googleSheetId}
                        onChange={(e) =>
                          setCompanyDraft({
                            ...companyDraft,
                            googleSheetId: e.target.value.trim(),
                          })
                        }
                        placeholder="Ví dụ: 1AbCdEfGhIjKlMnOpQrStUvWxYz…"
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 bg-[#141416] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#D95D24]"
                    >
                      <Check aria-hidden="true" className="h-4 w-4" />
                      <span>Áp dụng cấu hình công ty</span>
                    </button>
                  </div>

                  {/* Live Google Sheets Connector integrated cleanly inside Studio */}
                  <div className="mt-6 border-t border-[#D4CDC0] pt-5">
                    <div className="text-sm font-bold text-[#141416]">
                      Kết nối thử &amp; Đồng bộ trực tiếp từ Google Sheets
                    </div>
                    <p className="mt-1 text-xs text-[#5A564F]">
                      Dán link Google Sheets (đã bật quyền &ldquo;Ai có liên kết đều có thể XEM&rdquo;) để kiểm tra đồng bộ tức thì.
                    </p>
                    <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={sheetUrlInput}
                        onChange={(e) => setSheetUrlInput(e.target.value)}
                        placeholder="Dán link Google Sheets hoặc SHEET_ID…"
                        className="flex-1 border border-[#C6BEB0] bg-white px-3 py-2 font-mono text-xs"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={syncState === 'syncing'}
                          onClick={async () => {
                            if (!sheetUrlInput.trim()) return;
                            const ok = await onConnectSheet(sheetUrlInput.trim());
                            if (ok) showToast('✓ Đã đồng bộ dữ liệu trực tiếp từ Google Sheets!');
                          }}
                          className="inline-flex items-center gap-1.5 bg-[#D95D24] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C04D18]"
                        >
                          <RefreshCw
                            aria-hidden="true"
                            className={`h-3.5 w-3.5 ${syncState === 'syncing' ? 'animate-spin' : ''}`}
                          />
                          <span>Đồng bộ ngay</span>
                        </button>
                        {activeSheetId && (
                          <>
                            <button
                              type="button"
                              onClick={() => void onRefreshSheet()}
                              className="border border-[#C6BEB0] bg-white px-3 py-2 text-xs font-semibold"
                            >
                              Làm mới
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSheetUrlInput('');
                                onDisconnectSheet();
                                showToast('Đã ngắt kết nối Sheets, quay về dữ liệu gốc.');
                              }}
                              className="inline-flex items-center gap-1 border border-rose-300 bg-white px-3 py-2 text-xs font-semibold text-rose-700"
                            >
                              <Unplug aria-hidden="true" className="h-3.5 w-3.5" />
                              <span>Ngắt</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    {syncError && (
                      <p className="mt-2 bg-amber-100 px-3 py-1.5 text-xs text-amber-900">
                        {syncError}
                      </p>
                    )}
                  </div>
                </form>
              ) : editingMode !== 'none' ? (
                /* CREATE / EDIT PRODUCT FORM */
                <form
                  onSubmit={handleSaveProductForm}
                  className="mx-auto max-w-4xl border border-[#D4CDC0] bg-[#F7F4ED] p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between border-b border-[#D4CDC0] pb-3">
                    <h3 className="font-display text-base font-bold text-[#141416]">
                      {editingMode === 'create'
                        ? 'Thêm Thiết Bị Mới Vào Danh Mục'
                        : `Chỉnh Sửa Thiết Bị: ${form.name}`}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingMode('none')}
                      className="text-xs font-semibold text-[#5A564F] hover:text-[#141416]"
                    >
                      ← Quay lại danh sách
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
                    <div className="sm:col-span-7">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Tên thiết bị *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="VD: Lò Nướng Đối Lưu 5 Khay Southstar NFC-5D…"
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Mã SKU *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.sku}
                        onChange={(e) => setForm({ ...form, sku: e.target.value })}
                        placeholder="VD: NFC-5D…"
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 font-mono text-sm"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Giá bán (Để trống = Liên hệ)
                      </label>
                      <input
                        type="text"
                        value={form.priceText}
                        onChange={(e) => setForm({ ...form, priceText: e.target.value })}
                        placeholder="Để trống hoặc nhập số…"
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 font-mono text-sm"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Nhóm danh mục (12 nhóm)
                      </label>
                      <select
                        value={form.categoryId}
                        onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 text-sm text-[#141416]"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Nguồn điện
                      </label>
                      <select
                        value={form.voltage}
                        onChange={(e) =>
                          setForm({ ...form, voltage: e.target.value as VoltageType })
                        }
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 text-sm text-[#141416]"
                      >
                        {VOLTAGE_CHOICES.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Công suất (kW)
                      </label>
                      <input
                        type="text"
                        value={form.powerKwText}
                        onChange={(e) => setForm({ ...form, powerKwText: e.target.value })}
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 font-mono text-sm"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Nhãn công suất hiển thị
                      </label>
                      <input
                        type="text"
                        value={form.powerLabel}
                        onChange={(e) => setForm({ ...form, powerLabel: e.target.value })}
                        placeholder="VD: 9.0 kW (9000W)…"
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-6">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Kích thước (Ngang × Sâu × Cao)
                      </label>
                      <input
                        type="text"
                        value={form.dimensions}
                        onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 font-mono text-sm"
                      />
                    </div>

                    <div className="sm:col-span-6">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Quy cách / Năng suất chính
                      </label>
                      <input
                        type="text"
                        value={form.capacityLabel}
                        onChange={(e) =>
                          setForm({ ...form, capacityLabel: e.target.value })
                        }
                        placeholder="VD: 5 khay (40×60 cm)…"
                        className="mt-1 w-full border border-[#C6BEB0] bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    {/* Image Input + Direct Local File Upload + Live Preview */}
                    <div className="sm:col-span-8">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Đường dẫn ảnh hoặc Link chia sẻ Google Drive
                      </label>
                      <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={form.image}
                          onChange={(e) => setForm({ ...form, image: e.target.value })}
                          placeholder="/images/products/... hoặc dán link Google Drive…"
                          className="flex-1 border border-[#C6BEB0] bg-white px-3 py-2 font-mono text-xs"
                        />
                        <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 border border-[#141416] bg-[#141416] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#D95D24]">
                          <ImagePlus aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>{uploadingImg ? 'Đang tải…' : 'Chọn ảnh từ máy'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => void handleUploadLocalFile(e)}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-center border border-[#D4CDC0] bg-[#EFEAE1] p-2 sm:col-span-4">
                      <div className="flex h-24 w-24 items-center justify-center">
                        <ProductImage
                          src={form.image}
                          alt={form.name || 'Xem trước'}
                          fallbackCategorySlug={form.categoryId}
                          width={120}
                          height={120}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-6">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Điểm nổi bật (Mỗi dòng 1 ý)
                      </label>
                      <textarea
                        rows={4}
                        value={form.highlightsText}
                        onChange={(e) =>
                          setForm({ ...form, highlightsText: e.target.value })
                        }
                        className="mt-1 w-full border border-[#C6BEB0] bg-white p-2.5 text-xs leading-relaxed"
                      />
                    </div>

                    <div className="sm:col-span-6">
                      <label className="block text-xs font-semibold text-[#5A564F]">
                        Thông số chi tiết (Định dạng &ldquo;Tên thông số: Giá trị&rdquo;, mỗi dòng 1 mục)
                      </label>
                      <textarea
                        rows={4}
                        value={form.specsText}
                        onChange={(e) => setForm({ ...form, specsText: e.target.value })}
                        className="mt-1 w-full border border-[#C6BEB0] bg-white p-2.5 font-mono text-xs leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D4CDC0] pt-4">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#141416]">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                        className="h-4 w-4 accent-[#D95D24]"
                      />
                      <span>Đánh dấu là sản phẩm tiêu biểu (Featured)</span>
                    </label>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingMode('none')}
                        className="border border-[#C6BEB0] bg-white px-4 py-2 text-xs font-semibold text-[#141416]"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        className="bg-[#D95D24] px-5 py-2 text-xs font-semibold text-white hover:bg-[#C04D18]"
                      >
                        {editingMode === 'create' ? 'Tạo sản phẩm' : 'Cập nhật thay đổi'}
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                /* PRODUCTS MANAGEMENT TABLE */
                <>
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                      <div className="relative flex-1 sm:max-w-xs">
                        <Search
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6F6A61]"
                        />
                        <input
                          type="search"
                          aria-label="Tìm nhanh trong Studio"
                          placeholder="Tìm tên máy hoặc mã SKU…"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full border border-[#C6BEB0] bg-[#F7F4ED] py-2 pr-3 pl-9 text-xs"
                        />
                      </div>

                      <select
                        aria-label="Lọc theo nhóm thiết bị"
                        value={catFilter}
                        onChange={(e) => setCatFilter(e.target.value)}
                        className="border border-[#C6BEB0] bg-[#F7F4ED] px-3 py-2 text-xs font-medium text-[#141416]"
                      >
                        <option value="all">Tất cả 12 nhóm ({allProducts.length})</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.shortName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenCreate}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#F2C96B] px-4 py-2 text-xs font-bold text-[#24160E] hover:bg-[#E7B94E]"
                    >
                      <Plus aria-hidden="true" className="h-4 w-4" />
                      <span>Thêm sản phẩm mới</span>
                    </button>
                  </div>

                  <div className="mt-4 divide-y divide-[#E6DEC8] overflow-hidden rounded-2xl border border-[#E6DEC8] bg-white">
                    {filteredList.map((item) => {
                      const isHidden = item.status === 'hidden';
                      const pInfo = formatProductPrice(
                        item.price,
                        companyDraft.priceDefaultLabel,
                      );

                      return (
                        <div
                          key={item.id}
                          className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${
                            isHidden ? 'bg-[#E5DFD3]/70 opacity-65' : ''
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3.5">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center">
                              <ProductImage
                                src={item.image}
                                alt={item.name}
                                fallbackCategorySlug={item.categoryId}
                                width={80}
                                height={80}
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="tabular-specs bg-[#141416] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                  {item.sku}
                                </span>
                                <span className="tabular-specs text-[11px] text-[#5A564F]">
                                  {item.voltage} · {item.powerLabel}
                                </span>
                                {isHidden && (
                                  <span className="bg-amber-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                    ĐANG ẨN
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 truncate font-display text-sm font-bold text-[#141416]">
                                {item.name}
                              </div>
                              <div className="text-xs font-semibold text-[#B84814]">
                                {pInfo.text}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(item)}
                              className="inline-flex items-center gap-1 border border-[#C6BEB0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141416] hover:border-[#141416]"
                            >
                              <Pencil aria-hidden="true" className="h-3 w-3" />
                              <span>Sửa</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleVisibility(item)}
                              className="inline-flex items-center gap-1 border border-[#C6BEB0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141416] hover:border-[#141416]"
                              title={isHidden ? 'Hiện lại sản phẩm' : 'Tạm ẩn sản phẩm'}
                            >
                              {isHidden ? (
                                <>
                                  <Eye aria-hidden="true" className="h-3 w-3 text-emerald-700" />
                                  <span>Hiện</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff aria-hidden="true" className="h-3 w-3 text-[#6E6960]" />
                                  <span>Ẩn</span>
                                </>
                              )}
                            </button>

                            {confirmDeleteId === item.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteConfirmed(item.id)}
                                  className="bg-rose-700 px-2.5 py-1.5 text-xs font-semibold text-white"
                                >
                                  Xác nhận xóa
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 text-xs text-[#5A564F]"
                                >
                                  Hủy
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                aria-label={`Xóa ${item.name}`}
                                className="inline-flex items-center gap-1 border border-rose-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                              >
                                <Trash2 aria-hidden="true" className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Bottom Persist & Export Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6DEC8] bg-[#F4EFE4] px-5 py-3.5">
              <div className="text-xs text-[#625246]">
                Tổng số:{' '}
                <strong className="text-[#24160E]">
                  {allProducts.filter((p) => p.status === 'active').length} đang hiện
                </strong>
                {' / '}
                {allProducts.filter((p) => p.status === 'hidden').length} đang ẩn
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={savingDisk}
                  onClick={() => void handlePersistToDisk()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F2C96B] px-4 py-2 text-xs font-bold text-[#24160E] hover:bg-[#E7B94E] disabled:opacity-60"
                >
                  <HardDriveDownload aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>
                    {savingDisk ? 'Đang lưu…' : 'Lưu thẳng vào mã nguồn máy'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    downloadGoogleSheetsProductsCsv(allProducts);
                    showToast('✓ Đã xuất file CSV chuẩn 16 cột để Import lên Google Sheets.');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#24160E] px-4 py-2 text-xs font-bold text-[#FBF9F3] hover:bg-[#3B261A]"
                >
                  <FileSpreadsheet aria-hidden="true" className="h-3.5 w-3.5 text-[#F2C96B]" />
                  <span>Xuất CSV Google Sheets</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    downloadProductsJson(allProducts);
                    showToast('✓ Đã tải xuống file products.json.');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DCEAF8] bg-white px-4 py-2 text-xs font-bold text-[#1F4368] hover:bg-[#DCEAF8]"
                >
                  <Download aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Tải products.json</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
