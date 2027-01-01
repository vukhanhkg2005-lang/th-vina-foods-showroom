import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  LayoutGrid,
  List,
  MessageCircle,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
  Zap,
} from 'lucide-react';
import { ProductImage } from '@/components/common/ProductImage';
import type { HeroFilterJumpPayload } from '@/components/hero/HeroProductionPipeline';
import type { Category, CompanyConfig, Product, UseCaseTag } from '@/types/catalog';
import {
  buildProductInquiryText,
  buildZaloUrl,
  formatProductPrice,
  normalizeVietnamese,
} from '@/utils/format';

interface CatalogListDirectoryProps {
  categories: Category[];
  products: Product[];
  company: CompanyConfig;
  externalJumpFilter?: { payload: HeroFilterJumpPayload; nonce: number } | null;
  onSelectProduct: (product: Product, currentFiltered: Product[]) => void;
  onAddToQuote: (product: Product) => void;
  getQuoteQuantity: (productId: string) => number;
}

type VoltageFilter = 'all' | '220V' | '380V' | 'Gas';
type ViewMode = 'list' | 'grid2';

const VOLTAGE_OPTIONS: { id: VoltageFilter; label: string }[] = [
  { id: 'all', label: 'Mọi nguồn điện' },
  { id: '220V', label: 'Điện gia đình 220V' },
  { id: '380V', label: 'Điện công nghiệp 380V' },
  { id: 'Gas', label: 'Dùng Gas LPG' },
];

export function CatalogListDirectory({
  categories,
  products,
  company,
  externalJumpFilter,
  onSelectProduct,
  onAddToQuote,
  getQuoteQuantity,
}: CatalogListDirectoryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stageFilter, setStageFilter] = useState<{
    label: string;
    categoryIds: string[];
  } | null>(null);
  const [useCaseFilter, setUseCaseFilter] = useState<{
    label: string;
    tag: UseCaseTag;
  } | null>(null);
  const [voltageFilter, setVoltageFilter] = useState<VoltageFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  useEffect(() => {
    if (!externalJumpFilter) return;
    const { payload } = externalJumpFilter;
    if (payload.type === 'category' && payload.categoryId) {
      setSelectedCategory(payload.categoryId);
      setStageFilter(null);
      setUseCaseFilter(null);
    } else if (payload.type === 'stage' && payload.categoryIds) {
      setSelectedCategory('all');
      setStageFilter({ label: payload.label, categoryIds: payload.categoryIds });
      setUseCaseFilter(null);
    } else if (payload.type === 'useCase' && payload.useCase) {
      setSelectedCategory('all');
      setStageFilter(null);
      setUseCaseFilter({ label: payload.label, tag: payload.useCase });
    }
  }, [externalJumpFilter]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const categoryNameMap = useMemo(() => {
    const m = new Map<string, Category>();
    for (const c of categories) m.set(c.id, c);
    return m;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = normalizeVietnamese(searchQuery);

    return products.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }

      if (stageFilter && !stageFilter.categoryIds.includes(item.categoryId)) {
        return false;
      }

      if (useCaseFilter && !item.useCases.includes(useCaseFilter.tag)) {
        return false;
      }

      if (voltageFilter === '220V' && !item.voltage.includes('220V')) {
        return false;
      }
      if (voltageFilter === '380V' && !item.voltage.includes('380V')) {
        return false;
      }
      if (voltageFilter === 'Gas' && !/gas/i.test(item.voltage)) {
        return false;
      }

      if (q) {
        const haystack = normalizeVietnamese(
          `${item.name} ${item.sku} ${item.capacityLabel} ${item.dimensions} ${item.powerLabel} ${item.highlights.join(' ')}`,
        );
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [products, searchQuery, selectedCategory, stageFilter, useCaseFilter, voltageFilter]);

  const groupedSections = useMemo(() => {
    if (selectedCategory !== 'all') {
      const cat = categoryNameMap.get(selectedCategory);
      return cat ? [{ category: cat, items: filteredProducts }] : [];
    }
    return categories
      .map((cat) => ({
        category: cat,
        items: filteredProducts.filter((p) => p.categoryId === cat.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, categoryNameMap, filteredProducts, selectedCategory]);

  const handleQuickZalo = async (e: React.MouseEvent, item: Product) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(buildProductInquiryText(item));
    } catch {
      // ignore
    }
    window.open(buildZaloUrl(company.zaloPhone), '_blank', 'noopener,noreferrer');
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setStageFilter(null);
    setUseCaseFilter(null);
    setVoltageFilter('all');
    setSearchQuery('');
  };

  const hasActiveFilter =
    selectedCategory !== 'all' ||
    stageFilter !== null ||
    useCaseFilter !== null ||
    voltageFilter !== 'all' ||
    searchQuery.trim() !== '';

  return (
    <section id="danh-muc" className="scroll-mt-24 bg-[#FBF9F3] py-14 sm:py-20">
      <div className="mx-auto max-w-[1340px] px-4 sm:px-6">
        {/* Section Title + Rounded Search & View Capsule */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E6DEC8] pb-6 lg:flex-row lg:items-end">
          <div>
            <span className="tabular-specs inline-flex items-center rounded-full bg-[#DCEAF8] px-3 py-1 text-xs font-bold text-[#1F4368]">
              Danh mục đầy đủ · {products.length} thiết bị riêng biệt
            </span>
            <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-[#24160E] sm:text-4xl">
              Bảng tra cứu &amp; chọn máy trực tiếp
            </h2>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#625246] sm:text-sm">
              Mỗi thiết bị sử dụng đúng hình ảnh thực tế tách nền từ Catalog — chạm vào bất kỳ máy nào bên dưới để xem thông số, chọn quy cách và nhận báo giá.
            </p>
          </div>

          {/* Pill Search + Pill View Switcher */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative min-w-[260px] sm:w-80">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#625246]"
              />
              <input
                type="search"
                name="catalogSearch"
                aria-label="Tìm theo tên máy, mã SKU hoặc dung tích"
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên máy, mã YXD, HS-20, 30 lít…"
                className="w-full rounded-full border border-[#D4E3F3] bg-white py-2.5 pr-9 pl-10 text-sm text-[#24160E] shadow-[0_2px_10px_rgba(36,22,14,0.03)] transition-colors placeholder:text-[#8E7D70] focus:border-[#24160E] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa"
                  className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#625246] hover:bg-[#F4EFE4] hover:text-[#24160E]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* List vs 2-Col Showcase Capsule */}
            <div
              role="group"
              aria-label="Chế độ hiển thị"
              className="inline-flex self-start rounded-full bg-[#DCEAF8] p-1 sm:self-auto"
            >
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#24160E] text-[#FBF9F3] shadow-xs'
                    : 'text-[#1F4368] hover:text-[#24160E]'
                }`}
              >
                <List aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Dạng List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid2')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                  viewMode === 'grid2'
                    ? 'bg-[#24160E] text-[#FBF9F3] shadow-xs'
                    : 'text-[#1F4368] hover:text-[#24160E]'
                }`}
              >
                <LayoutGrid aria-hidden="true" className="h-3.5 w-3.5" />
                <span>2 Cột lớn</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sticky 12-Category Pill Bar (High-opacity solid background without backdrop-blur for locked 120fps scrolling) */}
        <div className="sticky top-[68px] z-30 -mx-4 border-b border-[#E6DEC8] bg-[#FBF9F3]/98 px-4 py-3 shadow-[0_6px_16px_rgba(36,22,14,0.03)] sm:top-[74px] sm:-mx-6 sm:px-6">
          {/* Row 1: Clickable 12 Category Capsules */}
          <div
            role="tablist"
            aria-label="Lọc theo 12 nhóm thiết bị"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1.5"
          >
            <button
              role="tab"
              type="button"
              aria-selected={selectedCategory === 'all' && !stageFilter && !useCaseFilter}
              onClick={() => {
                setSelectedCategory('all');
                setStageFilter(null);
                setUseCaseFilter(null);
              }}
              className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#24160E] text-[#FBF9F3] shadow-xs'
                  : 'border border-[#E6DEC8] bg-white text-[#3B261A] hover:border-[#24160E]/30 hover:bg-[#EBF3FC]'
              }`}
            >
              Tất cả thiết bị ({products.length})
            </button>

            {categories.map((cat) => {
              const count = categoryCounts.get(cat.id) ?? 0;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setStageFilter(null);
                    setUseCaseFilter(null);
                  }}
                  className={`shrink-0 cursor-pointer rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                    isSelected
                      ? 'bg-[#F2C96B] text-[#24160E] shadow-xs'
                      : 'border border-[#E6DEC8] bg-white text-[#3B261A] hover:border-[#24160E]/30 hover:bg-[#EBF3FC]'
                  }`}
                >
                  {cat.shortName}{' '}
                  <span className="tabular-specs opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Row 2: Voltage Capsule Filters & Result Summary */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDE6D6] pt-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#625246]">
                <SlidersHorizontal aria-hidden="true" className="h-3 w-3" />
                <span>Nguồn điện:</span>
              </span>
              {VOLTAGE_OPTIONS.map((opt) => {
                const active = voltageFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setVoltageFilter(opt.id)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                      active
                        ? 'bg-[#24160E] text-[#FBF9F3]'
                        : 'bg-[#EBF3FC] text-[#1F4368] hover:bg-[#DCEAF8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              {stageFilter && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2C96B] px-3 py-1 text-[11px] font-bold text-[#24160E]">
                  <span>Khâu: {stageFilter.label}</span>
                  <button
                    type="button"
                    onClick={() => setStageFilter(null)}
                    aria-label="Bỏ lọc công đoạn"
                    className="rounded-full p-0.5 hover:bg-[#24160E]/10"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {useCaseFilter && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2C96B] px-3 py-1 text-[11px] font-bold text-[#24160E]">
                  <span>Mô hình: {useCaseFilter.label}</span>
                  <button
                    type="button"
                    onClick={() => setUseCaseFilter(null)}
                    aria-label="Bỏ lọc mô hình"
                    className="rounded-full p-0.5 hover:bg-[#24160E]/10"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              <span className="tabular-specs font-medium text-[#625246]">
                Hiển thị <strong className="text-[#24160E]">{filteredProducts.length}</strong> /{' '}
                {products.length} sản phẩm
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#F4EFE4] px-2.5 py-1 font-bold text-[#24160E] hover:bg-[#F2C96B]"
                >
                  <RotateCcw aria-hidden="true" className="h-3 w-3" />
                  <span>Đặt lại</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="my-12 rounded-3xl border border-[#E6DEC8] bg-[#F4EFE4] p-10 text-center">
            <p className="font-display text-base font-bold text-[#24160E]">
              Không tìm thấy thiết bị khớp với bộ lọc hiện tại
            </p>
            <p className="mt-1 text-xs text-[#625246]">
              Thử xóa từ khóa tìm kiếm hoặc chuyển nguồn điện về &ldquo;Mọi nguồn điện&rdquo;.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 cursor-pointer rounded-full bg-[#24160E] px-5 py-2.5 text-xs font-bold text-[#FBF9F3] transition-colors hover:bg-[#3B261A]"
            >
              Xem lại toàn bộ {products.length} thiết bị
            </button>
          </div>
        ) : (
          /* ALL 70 INDIVIDUAL PRODUCTS — Pure CSS GPU Hover + content-visibility: auto for 120fps scrolling */
          <div className="mt-8 space-y-12">
            {groupedSections.map(({ category, items }) => (
              <div key={category.id} className="catalog-group-cv">
                {/* Category Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8CEB8] pb-3">
                  <div className="flex items-center gap-3">
                    <span className="tabular-specs inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#F2C96B] text-xs font-extrabold text-[#24160E]">
                      {String(category.order).padStart(2, '0')}
                    </span>
                    <h3 className="font-display text-xl font-extrabold tracking-tight text-[#24160E] sm:text-2xl">
                      {category.name}
                    </h3>
                  </div>
                  <span className="tabular-specs rounded-full bg-[#EBF3FC] px-3 py-1 text-xs font-bold text-[#1F4368]">
                    {items.length} thiết bị
                  </span>
                </div>

                {viewMode === 'list' ? (
                  /* MODERN INTERACTIVE LIST VIEW — Unified Seamless Background, Zero Inner Image Boxes, Zero Drop-Shadow Lag */
                  <div className="mt-2 divide-y divide-[#EAE2D0]">
                    {items.map((item) => {
                      const priceInfo = formatProductPrice(
                        item.price,
                        company.priceDefaultLabel,
                      );
                      const qtyInQuote = getQuoteQuantity(item.id);

                      return (
                        <article
                          key={item.id}
                          onClick={() => onSelectProduct(item, filteredProducts)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectProduct(item, filteredProducts);
                            }
                          }}
                          tabIndex={0}
                          role="button"
                          aria-label={`Xem chi tiết ${item.name} mã ${item.sku}`}
                          className="group relative grid cursor-pointer grid-cols-1 items-center gap-4 rounded-3xl px-3 py-5 transition-colors duration-150 hover:bg-[#F3EEE2] sm:grid-cols-12 sm:gap-6 sm:px-5"
                        >
                          {/* Col 1 (3 cols): Individual Product's Own Frameless Cutout on Unified Canvas */}
                          <div className="relative flex h-44 w-full items-center justify-center sm:col-span-3 sm:h-40">
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-1 h-5 w-[56%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(36,22,14,0.16)_0%,rgba(36,22,14,0)_100%)]"
                            />
                            <div className="flex h-full w-full items-center justify-center transition-transform duration-200 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.05]">
                              <ProductImage
                                src={item.image}
                                alt={item.name}
                                fallbackCategorySlug={item.categoryId}
                                width={420}
                                height={420}
                                className="max-h-full max-w-[92%] object-contain"
                              />
                            </div>
                          </div>

                          {/* Col 2 (6 cols): Product Name, Pill Badges & Specs */}
                          <div className="min-w-0 sm:col-span-6">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="tabular-specs rounded-full bg-[#24160E] px-2.5 py-0.5 text-[11px] font-bold text-[#FBF9F3]">
                                {item.sku}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCEAF8] px-2.5 py-0.5 text-[11px] font-bold text-[#1F4368]">
                                <Zap aria-hidden="true" className="h-3 w-3" />
                                <span className="tabular-specs">{item.voltage}</span>
                              </span>
                              {item.variants && item.variants.length > 1 && (
                                <span className="rounded-full bg-[#F2C96B]/45 px-2.5 py-0.5 text-[11px] font-bold text-[#24160E]">
                                  {item.variants.length} tùy chọn quy cách
                                </span>
                              )}
                            </div>

                            <h4 className="mt-2 font-display text-base font-extrabold text-[#24160E] transition-colors group-hover:text-[#1F4368] sm:text-lg">
                              {item.name}
                            </h4>

                            <p className="mt-1 line-clamp-1 text-xs text-[#625246]">
                              {item.highlights[0]}
                            </p>

                            {/* Inline Key Technical Readout */}
                            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#E6DEC8] pt-2.5 text-xs">
                              <div>
                                <span className="block text-[10px] text-[#7D6B5D]">
                                  Quy cách / Năng suất
                                </span>
                                <span className="font-bold text-[#24160E]">
                                  {item.capacityLabel}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] text-[#7D6B5D]">
                                  Công suất
                                </span>
                                <span className="tabular-specs font-bold text-[#24160E]">
                                  {item.powerLabel}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] text-[#7D6B5D]">
                                  Kích thước (mm)
                                </span>
                                <span
                                  className="tabular-specs block truncate font-bold text-[#24160E]"
                                  title={item.dimensions}
                                >
                                  {item.dimensions}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Col 3 (3 cols): Price / Contact Status + Rounded Pill Actions */}
                          <div className="flex flex-row items-center justify-between gap-3 border-t border-[#E6DEC8] pt-3 sm:col-span-3 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:pt-0">
                            <div className="sm:text-right">
                              <span className="block text-[10px] text-[#7D6B5D]">
                                Báo giá thiết bị
                              </span>
                              <span className="font-display text-sm font-extrabold text-[#24160E]">
                                {priceInfo.text}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAddToQuote(item);
                                }}
                                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                                  qtyInQuote > 0
                                    ? 'bg-[#24160E] text-[#F2C96B]'
                                    : 'bg-[#F2C96B] text-[#24160E] hover:bg-[#E7B94E]'
                                }`}
                                title="Thêm thiết bị này vào Danh sách yêu cầu báo giá"
                              >
                                {qtyInQuote > 0 ? (
                                  <>
                                    <Check aria-hidden="true" className="h-3.5 w-3.5" />
                                    <span className="tabular-specs">Đã chọn ({qtyInQuote})</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                                    <span>Báo giá</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={(e) => void handleQuickZalo(e, item)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#DCEAF8] px-3 py-2 text-xs font-bold text-[#1F4368] transition-colors hover:bg-[#CBE0F5]"
                                title="Nhắn Zalo hỏi giá nhanh mẫu này"
                              >
                                <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
                                <span>Zalo</span>
                              </button>

                              <span className="inline-flex items-center gap-1 rounded-full border border-[#24160E]/15 bg-white px-3 py-2 text-xs font-bold text-[#24160E] transition-colors group-hover:bg-[#24160E] group-hover:text-[#FBF9F3]">
                                <span>Chi tiết</span>
                                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  /* OPTIONAL 2-COLUMN LARGE SHOWCASE VIEW — Soft Rounded Cards with Unified Surface */
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {items.map((item) => {
                      const priceInfo = formatProductPrice(
                        item.price,
                        company.priceDefaultLabel,
                      );
                      const qtyInQuote = getQuoteQuantity(item.id);
                      return (
                        <article
                          key={item.id}
                          onClick={() => onSelectProduct(item, filteredProducts)}
                          tabIndex={0}
                          role="button"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectProduct(item, filteredProducts);
                            }
                          }}
                          className="group flex cursor-pointer flex-col justify-between rounded-[28px] border border-[#E6DEC8] bg-white p-6 shadow-[0_8px_24px_rgba(36,22,14,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-[#24160E]/25 hover:shadow-[0_14px_32px_rgba(36,22,14,0.08)]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="tabular-specs rounded-full bg-[#24160E] px-3 py-0.5 text-xs font-bold text-[#FBF9F3]">
                              {item.sku}
                            </span>
                            <span className="tabular-specs rounded-full bg-[#DCEAF8] px-3 py-0.5 text-xs font-bold text-[#1F4368]">
                              {item.voltage} · {item.powerLabel}
                            </span>
                          </div>

                          <div className="relative my-6 flex h-56 w-full items-center justify-center">
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-1 h-6 w-[55%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(36,22,14,0.16)_0%,rgba(36,22,14,0)_100%)]"
                            />
                            <div className="flex h-full w-full items-center justify-center transition-transform duration-200 ease-out group-hover:-translate-y-2 group-hover:scale-[1.05]">
                              <ProductImage
                                src={item.image}
                                alt={item.name}
                                fallbackCategorySlug={item.categoryId}
                                width={540}
                                height={540}
                                className="max-h-full max-w-[90%] object-contain"
                              />
                            </div>
                          </div>

                          <div>
                            <h4 className="font-display text-lg font-extrabold text-[#24160E] group-hover:text-[#1F4368]">
                              {item.name}
                            </h4>
                            <p className="mt-1 text-xs text-[#625246]">
                              {item.capacityLabel} · {item.dimensions}
                            </p>
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE9DC] pt-3.5">
                              <span className="text-xs font-extrabold text-[#24160E]">
                                {priceInfo.text}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onAddToQuote(item);
                                  }}
                                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                                    qtyInQuote > 0
                                      ? 'bg-[#24160E] text-[#F2C96B]'
                                      : 'bg-[#F2C96B] text-[#24160E] hover:bg-[#E7B94E]'
                                  }`}
                                >
                                  {qtyInQuote > 0 ? (
                                    <>
                                      <Check aria-hidden="true" className="h-3 w-3" />
                                      <span className="tabular-specs">Đã chọn ({qtyInQuote})</span>
                                    </>
                                  ) : (
                                    <>
                                      <Plus aria-hidden="true" className="h-3 w-3" />
                                      <span>Báo giá</span>
                                    </>
                                  )}
                                </button>

                                <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF3FC] px-3 py-1.5 text-xs font-bold text-[#1F4368] transition-colors group-hover:bg-[#24160E] group-hover:text-[#FBF9F3]">
                                  <span>Chi tiết</span>
                                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                                </span>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
