import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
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
    <section id="danh-muc" className="scroll-mt-20 bg-[#EFEAE1] py-14 sm:py-20">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        {/* Section Title + Live Counter */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#D4CDC0] pb-6 lg:flex-row lg:items-end">
          <div>
            <div className="tabular-specs text-xs font-semibold tracking-wider uppercase text-[#D95D24]">
              DANH MỤC ĐẦY ĐỦ · {products.length} THIẾT BỊ RIÊNG BIỆT
            </div>
            <h2 className="mt-1 font-industrial text-4xl font-extrabold tracking-wide uppercase text-[#141416] sm:text-5xl">
              Bảng tra cứu &amp; chọn máy trực tiếp
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#5A564F]">
              Mỗi thiết bị sử dụng đúng hình ảnh thực tế từ Catalog — bấm vào bất kỳ máy nào trong {products.length} mẫu bên dưới để xem trọn bộ thông số kỹ thuật, chọn quy cách và nhận báo giá.
            </p>
          </div>

          {/* Search + View Toggle */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative min-w-[260px] sm:w-80">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6F6A61]"
              />
              <input
                type="search"
                name="catalogSearch"
                aria-label="Tìm theo tên máy, mã SKU hoặc dung tích"
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên máy, mã YXD, HS-20, 30 lít…"
                className="w-full border border-[#C6BEB0] bg-[#F7F4ED] py-2.5 pr-9 pl-10 text-sm text-[#141416] placeholder:text-[#857F75] focus:border-[#141416]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#6F6A61] hover:text-[#141416]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* List vs 2-Col Showcase Switcher */}
            <div
              role="group"
              aria-label="Chế độ hiển thị"
              className="inline-flex self-start border border-[#C6BEB0] bg-[#E6E0D4] p-0.5 sm:self-auto"
            >
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#141416] text-white'
                    : 'text-[#4E4A43] hover:text-[#141416]'
                }`}
              >
                <List aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Dạng List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid2')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors ${
                  viewMode === 'grid2'
                    ? 'bg-[#141416] text-white'
                    : 'text-[#4E4A43] hover:text-[#141416]'
                }`}
              >
                <LayoutGrid aria-hidden="true" className="h-3.5 w-3.5" />
                <span>2 Cột lớn</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Interactive 12-Category Filter Bar + Voltage Filter */}
        <div className="sticky top-[66px] z-30 -mx-4 border-b border-[#D4CDC0] bg-[#EFEAE1]/95 px-4 py-3 backdrop-blur-md sm:-mx-8 sm:px-8">
          {/* Row 1: Clickable 12 Category Pills */}
          <div
            role="tablist"
            aria-label="Lọc theo 12 nhóm thiết bị"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-2"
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
              className={`relative shrink-0 px-3.5 py-2 text-xs font-bold transition-colors ${
                selectedCategory === 'all'
                  ? 'text-white'
                  : 'border border-[#CCC4B6] bg-[#F6F3EC] text-[#3E3B35] hover:border-[#141416] hover:text-[#141416]'
              }`}
            >
              {selectedCategory === 'all' && (
                <motion.span
                  layoutId="active-category-filter"
                  transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                  className="absolute inset-0 bg-[#141416]"
                />
              )}
              <span className="relative z-10">
                Tất cả thiết bị ({products.length})
              </span>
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
                  className={`relative shrink-0 px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'text-white'
                      : 'border border-[#CCC4B6] bg-[#F6F3EC] text-[#3E3B35] hover:border-[#141416] hover:text-[#141416]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="active-category-filter"
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                      className="absolute inset-0 bg-[#D95D24]"
                    />
                  )}
                  <span className="relative z-10">
                    {cat.shortName}{' '}
                    <span className="tabular-specs opacity-80">({count})</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Row 2: Voltage Hardware Filters & Result Summary */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#DFD8CA] pt-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#6E6960]">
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
                    className={`px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#141416] text-white'
                        : 'bg-[#E4DDD0] text-[#4E4A43] hover:bg-[#D8D0C1] hover:text-[#141416]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              {stageFilter && (
                <span className="inline-flex items-center gap-1.5 bg-[#D95D24] px-2.5 py-1 text-[11px] font-bold text-white">
                  <span>Khâu: {stageFilter.label}</span>
                  <button
                    type="button"
                    onClick={() => setStageFilter(null)}
                    aria-label="Bỏ lọc công đoạn"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {useCaseFilter && (
                <span className="inline-flex items-center gap-1.5 bg-[#D95D24] px-2.5 py-1 text-[11px] font-bold text-white">
                  <span>Mô hình: {useCaseFilter.label}</span>
                  <button
                    type="button"
                    onClick={() => setUseCaseFilter(null)}
                    aria-label="Bỏ lọc mô hình"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              <span className="tabular-specs font-medium text-[#5A564F]">
                Hiển thị <strong className="text-[#141416]">{filteredProducts.length}</strong> /{' '}
                {products.length} sản phẩm
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 font-semibold text-[#D95D24] hover:underline"
                >
                  <RotateCcw aria-hidden="true" className="h-3 w-3" />
                  <span>Đặt lại bộ lọc</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="my-12 border border-[#D4CDC0] bg-[#E8E2D6] p-10 text-center">
            <p className="font-display text-base font-bold text-[#141416]">
              Không tìm thấy thiết bị khớp với bộ lọc hiện tại
            </p>
            <p className="mt-1 text-xs text-[#5A564F]">
              Thử xóa từ khóa tìm kiếm hoặc chuyển nguồn điện về &ldquo;Mọi nguồn điện&rdquo;.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 bg-[#141416] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D95D24]"
            >
              Xem lại toàn bộ {products.length} thiết bị
            </button>
          </div>
        ) : (
          /* ALL 70 INDIVIDUAL PRODUCTS GROUPED CLEANLY WITH CLICK-TO-OPEN DETAIL DRAWER */
          <div className="mt-8 space-y-12">
            {groupedSections.map(({ category, items }) => (
              <div key={category.id}>
                {/* Category Sticky Subheader */}
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#141416] pb-2.5">
                  <div className="flex items-baseline gap-3">
                    <span className="tabular-specs text-sm font-bold text-[#D95D24]">
                      {String(category.order).padStart(2, '0')}
                    </span>
                    <h3 className="font-industrial text-2xl font-extrabold tracking-wide uppercase text-[#141416] sm:text-3xl">
                      {category.name}
                    </h3>
                  </div>
                  <span className="tabular-specs text-xs font-semibold text-[#5A564F]">
                    {items.length} thiết bị trong nhóm
                  </span>
                </div>

                {viewMode === 'list' ? (
                  /* MODERN INTERACTIVE LIST VIEW (Unified Seamless Background — Zero Inner Image Boxes!) */
                  <div className="divide-y divide-[#D4CDC0] border-b border-[#D4CDC0]">
                    {items.map((item) => {
                      const priceInfo = formatProductPrice(
                        item.price,
                        company.priceDefaultLabel,
                      );
                      const qtyInQuote = getQuoteQuantity(item.id);

                      return (
                        <motion.article
                          key={item.id}
                          whileHover="hovered"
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
                          className="group relative grid cursor-pointer grid-cols-1 items-center gap-4 bg-[#EFEAE1] px-2 py-5 transition-colors duration-200 hover:bg-[#E6DFD2] sm:grid-cols-12 sm:gap-6 sm:px-4"
                        >
                          {/* Animated Left Accent Bar on Hover */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-[3px] origin-center scale-y-0 bg-[#D95D24] transition-transform duration-200 group-hover:scale-y-100"
                          />

                          {/* Col 1 (3 cols): Individual Product's Own Catalog Cutout — Large & Frameless! */}
                          <div className="relative flex h-44 w-full items-center justify-center sm:col-span-3 sm:h-40">
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-0.5 h-5 w-[58%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(20,20,22,0.22)_0%,rgba(20,20,22,0)_100%)]"
                            />
                            <motion.div
                              variants={{ hovered: { y: -5, scale: 1.06 } }}
                              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                              className="flex h-full w-full items-center justify-center"
                            >
                              <ProductImage
                                src={item.image}
                                alt={item.name}
                                fallbackCategorySlug={item.categoryId}
                                width={420}
                                height={420}
                                className="machine-drop-light max-h-full max-w-[92%] object-contain"
                              />
                            </motion.div>
                          </div>

                          {/* Col 2 (6 cols): Product Name, SKU, Specs & Variant Count */}
                          <div className="min-w-0 sm:col-span-6">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="tabular-specs bg-[#141416] px-2 py-0.5 text-[11px] font-semibold text-white">
                                {item.sku}
                              </span>
                              <span className="inline-flex items-center gap-1 bg-[#E1DAD0] px-2 py-0.5 text-[11px] font-semibold text-[#3B3833]">
                                <Zap aria-hidden="true" className="h-3 w-3 text-[#D95D24]" />
                                <span className="tabular-specs">{item.voltage}</span>
                              </span>
                              {item.variants && item.variants.length > 1 && (
                                <span className="border border-[#D95D24]/40 bg-[#D95D24]/10 px-2 py-0.5 text-[11px] font-semibold text-[#B84814]">
                                  {item.variants.length} tùy chọn quy cách
                                </span>
                              )}
                            </div>

                            <h4 className="mt-2 font-display text-base font-bold text-[#141416] transition-colors group-hover:text-[#D95D24] sm:text-lg">
                              {item.name}
                            </h4>

                            <p className="mt-1 line-clamp-1 text-xs text-[#5A564F]">
                              {item.highlights[0]}
                            </p>

                            {/* Inline Key Technical Readout */}
                            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#DCD5C7] pt-2.5 text-xs">
                              <div>
                                <span className="block text-[10px] text-[#78736A]">
                                  Quy cách / Năng suất
                                </span>
                                <span className="font-semibold text-[#141416]">
                                  {item.capacityLabel}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] text-[#78736A]">
                                  Công suất
                                </span>
                                <span className="tabular-specs font-semibold text-[#141416]">
                                  {item.powerLabel}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] text-[#78736A]">
                                  Kích thước (mm)
                                </span>
                                <span
                                  className="tabular-specs block truncate font-semibold text-[#141416]"
                                  title={item.dimensions}
                                >
                                  {item.dimensions}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Col 3 (3 cols): Price / Contact Status + Direct Buttons */}
                          <div className="flex flex-row items-center justify-between gap-3 border-t border-[#DCD5C7] pt-3 sm:col-span-3 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:pt-0">
                            <div className="sm:text-right">
                              <span className="block text-[10px] text-[#78736A]">
                                Báo giá thiết bị
                              </span>
                              <span className="font-display text-sm font-extrabold text-[#B84814]">
                                {priceInfo.text}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAddToQuote(item);
                                }}
                                className={`inline-flex items-center gap-1 border px-3 py-2 text-xs font-semibold transition-colors ${
                                  qtyInQuote > 0
                                    ? 'border-[#D95D24] bg-[#D95D24] text-white hover:bg-[#C04D18]'
                                    : 'border-[#C6BEB0] bg-[#F7F4ED] text-[#141416] hover:border-[#141416]'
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
                                    <Plus aria-hidden="true" className="h-3.5 w-3.5 text-[#D95D24]" />
                                    <span>Báo giá</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={(e) => void handleQuickZalo(e, item)}
                                className="inline-flex items-center gap-1 border border-[#C6BEB0] bg-[#F7F4ED] px-2.5 py-2 text-xs font-semibold text-[#141416] transition-colors hover:border-[#141416]"
                                title="Nhắn Zalo hỏi giá nhanh mẫu này"
                              >
                                <MessageCircle
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5 text-[#D95D24]"
                                />
                                <span>Zalo</span>
                              </button>

                              <span className="inline-flex items-center gap-1 bg-[#141416] px-3 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-[#D95D24]">
                                <span>Chi tiết</span>
                                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </div>
                        </motion.article>
                      );
                    })}
                  </div>
                ) : (
                  /* OPTIONAL 2-COLUMN LARGE SHOWCASE VIEW (Also 100% Frameless & Clickable) */
                  <div className="grid grid-cols-1 border-r border-b border-[#D4CDC0] md:grid-cols-2">
                    {items.map((item) => {
                      const priceInfo = formatProductPrice(
                        item.price,
                        company.priceDefaultLabel,
                      );
                      const qtyInQuote = getQuoteQuantity(item.id);
                      return (
                        <motion.article
                          key={item.id}
                          whileHover="hovered"
                          onClick={() => onSelectProduct(item, filteredProducts)}
                          tabIndex={0}
                          role="button"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectProduct(item, filteredProducts);
                            }
                          }}
                          className="group flex cursor-pointer flex-col justify-between border-t border-l border-[#D4CDC0] bg-[#EFEAE1] p-6 transition-colors hover:bg-[#E6DFD2]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="tabular-specs bg-[#141416] px-2.5 py-0.5 text-xs font-semibold text-white">
                              {item.sku}
                            </span>
                            <span className="tabular-specs text-xs font-semibold text-[#5A564F]">
                              {item.voltage} · {item.powerLabel}
                            </span>
                          </div>

                          <div className="relative my-6 flex h-56 w-full items-center justify-center">
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-1 h-6 w-[55%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(20,20,22,0.22)_0%,rgba(20,20,22,0)_100%)]"
                            />
                            <motion.div
                              variants={{ hovered: { y: -8, scale: 1.05 } }}
                              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                              className="flex h-full w-full items-center justify-center"
                            >
                              <ProductImage
                                src={item.image}
                                alt={item.name}
                                fallbackCategorySlug={item.categoryId}
                                width={540}
                                height={540}
                                className="machine-drop-light max-h-full max-w-[90%] object-contain"
                              />
                            </motion.div>
                          </div>

                          <div>
                            <h4 className="font-display text-lg font-bold text-[#141416] group-hover:text-[#D95D24]">
                              {item.name}
                            </h4>
                            <p className="mt-1 text-xs text-[#5A564F]">
                              {item.capacityLabel} · {item.dimensions}
                            </p>
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#D4CDC0] pt-3">
                              <span className="text-xs font-extrabold text-[#B84814]">
                                {priceInfo.text}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onAddToQuote(item);
                                  }}
                                  className={`inline-flex items-center gap-1 border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                    qtyInQuote > 0
                                      ? 'border-[#D95D24] bg-[#D95D24] text-white'
                                      : 'border-[#C6BEB0] bg-[#F7F4ED] text-[#141416] hover:border-[#141416]'
                                  }`}
                                >
                                  {qtyInQuote > 0 ? (
                                    <>
                                      <Check aria-hidden="true" className="h-3 w-3" />
                                      <span className="tabular-specs">Đã chọn ({qtyInQuote})</span>
                                    </>
                                  ) : (
                                    <>
                                      <Plus aria-hidden="true" className="h-3 w-3 text-[#D95D24]" />
                                      <span>Báo giá</span>
                                    </>
                                  )}
                                </button>

                                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#141416] group-hover:text-[#D95D24]">
                                  <span>Chi tiết</span>
                                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.article>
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
