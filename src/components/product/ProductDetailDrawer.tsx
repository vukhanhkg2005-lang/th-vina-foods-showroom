import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  MessageCircle,
  Phone,
  Plus,
  X,
  Zap,
} from 'lucide-react';
import { ProductImage } from '@/components/common/ProductImage';
import type { Category, CompanyConfig, Product, ProductVariant } from '@/types/catalog';
import {
  buildProductInquiryText,
  buildZaloUrl,
  formatProductPrice,
} from '@/utils/format';

interface ProductDetailDrawerProps {
  product: Product | null;
  categories: Category[];
  filteredList: Product[];
  company: CompanyConfig;
  inQuoteCount: number;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToQuote: (product: Product, variant?: ProductVariant | null) => void;
  onOpenQuoteDrawer: () => void;
}

export function ProductDetailDrawer({
  product,
  categories,
  filteredList,
  company,
  inQuoteCount,
  onClose,
  onSelectProduct,
  onAddToQuote,
  onOpenQuoteDrawer,
}: ProductDetailDrawerProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setSelectedVariantId(product?.variants?.[0]?.id ?? '');
    setSelectedSwatchIdx(0);
    setCopied(false);
    setJustAdded(false);
  }, [product?.id]);

  // Hỗ trợ phím Esc để đóng và phím Mũi tên Trái/Phải để lướt nhanh qua 70 sản phẩm
  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && filteredList.length > 1) {
        const idx = filteredList.findIndex((p) => p.id === product.id);
        if (idx >= 0) {
          onSelectProduct(filteredList[(idx + 1) % filteredList.length]);
        }
      } else if (e.key === 'ArrowLeft' && filteredList.length > 1) {
        const idx = filteredList.findIndex((p) => p.id === product.id);
        if (idx >= 0) {
          onSelectProduct(
            filteredList[(idx - 1 + filteredList.length) % filteredList.length],
          );
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredList, onClose, onSelectProduct, product]);

  const currentIndex = product
    ? filteredList.findIndex((p) => p.id === product.id)
    : -1;

  const category = product
    ? categories.find((c) => c.id === product.categoryId)
    : undefined;

  const activeVariant =
    product?.variants?.find((v) => v.id === selectedVariantId) ??
    product?.variants?.[0] ??
    null;

  const displayedSku = activeVariant?.sku || product?.sku || '';
  const displayedVoltage = activeVariant?.voltage || product?.voltage || '';
  const displayedDimensions = activeVariant?.dimensions || product?.dimensions || '';
  const displayedPower =
    activeVariant?.powerKw !== undefined
      ? `${activeVariant.powerKw} kW`
      : product?.powerLabel || '';

  const priceInfo = formatProductPrice(
    activeVariant?.price ?? product?.price,
    company.priceDefaultLabel,
  );

  const handleCopySpec = async () => {
    if (!product) return;
    const text = buildProductInquiryText(product, activeVariant);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // ignore
    }
  };

  const handleZaloQuote = async () => {
    await handleCopySpec();
    window.open(buildZaloUrl(company.zaloPhone), '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {product && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-product-title"
          className="fixed inset-0 z-50 flex justify-end"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            className="relative z-10 flex h-dvh max-h-dvh w-full max-w-2xl flex-col overflow-hidden bg-[#EFEAE1] text-[#141416] shadow-2xl"
          >
            {/* Sticky Top Control Bar (Prev / Next across 70 items + Close) */}
            <div className="flex items-center justify-between border-b border-[#D4CDC0] bg-[#EFEAE1] px-5 py-3.5 sm:px-7">
              <div className="flex items-center gap-3">
                <span className="tabular-specs rounded bg-[#141416] px-2.5 py-1 text-xs font-semibold text-white">
                  {displayedSku}
                </span>
                {currentIndex >= 0 && (
                  <span className="tabular-specs text-xs font-medium text-[#5A564F]">
                    Máy {currentIndex + 1} / {filteredList.length}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {filteredList.length > 1 && currentIndex >= 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectProduct(
                          filteredList[
                            (currentIndex - 1 + filteredList.length) %
                              filteredList.length
                          ],
                        )
                      }
                      aria-label="Xem máy trước đó"
                      className="flex h-9 w-9 items-center justify-center border border-[#C6BEB0] bg-[#F6F3EC] text-[#141416] transition-colors hover:border-[#141416]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectProduct(
                          filteredList[(currentIndex + 1) % filteredList.length],
                        )
                      }
                      aria-label="Xem máy kế tiếp"
                      className="flex h-9 w-9 items-center justify-center border border-[#C6BEB0] bg-[#F6F3EC] text-[#141416] transition-colors hover:border-[#141416]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Đóng chi tiết thiết bị"
                  className="ml-1 flex h-9 w-9 items-center justify-center bg-[#141416] text-white transition-colors hover:bg-[#D95D24]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body (Uniform Seamless Background — Zero Inner Box!) */}
            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8"
            >
              {/* Frameless Large Cutout on Uniform #EFEAE1 Canvas */}
              <div className="relative flex h-64 w-full items-center justify-center sm:h-80">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 h-8 w-[60%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(20,20,22,0.24)_0%,rgba(20,20,22,0)_100%)]"
                />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, scale: 0.94, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                    className="flex h-full w-full items-center justify-center"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      fallbackCategorySlug={product.categoryId}
                      loading="eager"
                      width={800}
                      height={800}
                      className="machine-drop-light max-h-full max-w-[92%] object-contain"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Category & Title */}
              <div className="mt-5 border-t border-[#D4CDC0] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wider uppercase text-[#B84814]">
                    {category?.name || 'Thiết bị công nghiệp'}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-[#E3DCD0] px-2.5 py-1 text-xs font-semibold text-[#141416]">
                    <Zap aria-hidden="true" className="h-3.5 w-3.5 text-[#D95D24]" />
                    <span className="tabular-specs">{displayedVoltage}</span>
                  </span>
                </div>

                <h2
                  id="drawer-product-title"
                  className="mt-2 font-industrial text-3xl leading-[1.12] font-extrabold uppercase text-[#141416] sm:text-4xl"
                >
                  {product.name}
                </h2>

                <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-y border-[#D4CDC0] py-3">
                  <span className="text-xs font-medium text-[#5A564F]">
                    Báo giá xuất xưởng / dự án:
                  </span>
                  <span className="font-display text-lg font-extrabold text-[#D95D24]">
                    {priceInfo.text}
                  </span>
                </div>
              </div>

              {/* Interactive Variants (Size / Trays / Voltage) */}
              {product.variants && product.variants.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2 text-xs font-bold tracking-wider uppercase text-[#5A564F]">
                    Chọn cấu hình / quy cách máy:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => {
                      const active = v.id === activeVariant?.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariantId(v.id)}
                          className={`border px-3.5 py-2 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-100 active:translate-y-[1px] ${
                            active
                              ? 'border-[#141416] border-b-[3px] bg-[#141416] text-white'
                              : 'border-[#C6BEB0] border-b-[3px] bg-[#F6F3EC] text-[#141416] hover:border-[#141416]'
                          }`}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Optional Color Swatches from Catalog */}
              {product.colorSwatches && product.colorSwatches.length > 0 && (
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-xs font-semibold text-[#5A564F]">
                     Tùy chọn màu vỏ:
                  </span>
                  <div className="flex items-center gap-2">
                    {product.colorSwatches.map((hex, idx) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setSelectedSwatchIdx(idx)}
                        aria-label={`Màu ${hex}`}
                        style={{ backgroundColor: hex }}
                        className={`h-6 w-6 rounded-full border transition-transform ${
                          selectedSwatchIdx === idx
                            ? 'scale-110 border-[#D95D24] ring-2 ring-[#D95D24]/40'
                            : 'border-black/25'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Key Highlights */}
              {product.highlights.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xs font-bold tracking-wider uppercase text-[#5A564F]">
                    Đặc điểm vận hành nổi bật
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {product.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#242320]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#D95D24]"
                        />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Complete Technical Specification Table from Catalog PDF */}
              <div className="mt-6">
                <h3 className="text-xs font-bold tracking-wider uppercase text-[#5A564F]">
                  Bảng thông số kỹ thuật chuẩn Catalog
                </h3>
                <dl className="mt-2.5 divide-y divide-[#D4CDC0] border-y border-[#D4CDC0]">
                  <div className="grid grid-cols-12 py-2.5 text-sm">
                    <dt className="col-span-5 font-medium text-[#5A564F]">Mã sản phẩm</dt>
                    <dd className="tabular-specs col-span-7 font-semibold text-[#141416]">
                      {displayedSku}
                    </dd>
                  </div>
                  <div className="grid grid-cols-12 py-2.5 text-sm">
                    <dt className="col-span-5 font-medium text-[#5A564F]">Công suất</dt>
                    <dd className="tabular-specs col-span-7 font-semibold text-[#141416]">
                      {displayedPower}
                    </dd>
                  </div>
                  <div className="grid grid-cols-12 py-2.5 text-sm">
                    <dt className="col-span-5 font-medium text-[#5A564F]">Kích thước</dt>
                    <dd className="tabular-specs col-span-7 font-semibold text-[#141416]">
                      {displayedDimensions}
                    </dd>
                  </div>
                  {product.specs.map((spec) => (
                    <div key={spec.label} className="grid grid-cols-12 py-2.5 text-sm">
                      <dt className="col-span-5 pr-2 font-medium text-[#5A564F]">
                        {spec.label}
                      </dt>
                      <dd className="col-span-7 font-medium text-[#141416]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Sticky Bottom Contact & Quote Bar */}
            <div className="border-t border-[#D4CDC0] bg-[#E5DFD3] px-5 py-4 sm:px-8">
              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onAddToQuote(product, activeVariant);
                    setJustAdded(true);
                    window.setTimeout(() => setJustAdded(false), 1800);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 border border-[#141416] border-b-[3px] bg-[#141416] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#272A30] active:translate-y-[1px]"
                >
                  {justAdded ? (
                    <>
                      <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Đã thêm mã {displayedSku} vào Phiếu báo giá</span>
                    </>
                  ) : (
                    <>
                      <Plus aria-hidden="true" className="h-3.5 w-3.5 text-[#F49365]" />
                      <span>
                        Thêm vào Danh sách báo giá
                        {inQuoteCount > 0 ? ` (Đã có ${inQuoteCount})` : ''}
                      </span>
                    </>
                  )}
                </button>

                {inQuoteCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenQuoteDrawer();
                    }}
                    className="inline-flex items-center gap-1.5 border border-[#D95D24] bg-[#D95D24]/12 px-3.5 py-2.5 text-xs font-bold text-[#B84814] hover:bg-[#D95D24] hover:text-white"
                  >
                    <ClipboardList aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Mở phiếu</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => void handleZaloQuote()}
                  className="inline-flex flex-1 items-center justify-center gap-2 border-b-[3px] border-b-[#8C330C] bg-[#D95D24] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C04D18] active:translate-y-[1px]"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  <span>Nhận báo giá mã {displayedSku} qua Zalo</span>
                </button>

                <a
                  href={`tel:${company.hotline}`}
                  className="inline-flex items-center justify-center gap-2 border border-[#141416] bg-[#141416] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#2A2C32]"
                >
                  <Phone aria-hidden="true" className="h-3.5 w-3.5 text-[#F49365]" />
                  <span className="tabular-specs">{company.hotlineDisplay}</span>
                </a>

                <button
                  type="button"
                  aria-live="polite"
                  onClick={() => void handleCopySpec()}
                  className="inline-flex items-center justify-center gap-1.5 border border-[#BDB5A6] bg-[#F6F3EC] px-3.5 py-3 text-xs font-semibold text-[#141416] transition-colors hover:border-[#141416]"
                >
                  {copied ? (
                    <>
                      <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Chép mã</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
