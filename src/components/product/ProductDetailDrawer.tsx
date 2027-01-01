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
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#24160E]/45"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-dvh max-h-dvh w-full max-w-2xl flex-col overflow-hidden bg-[#FBF9F3] text-[#24160E] shadow-2xl sm:rounded-l-[32px]"
          >
            {/* Sticky Top Control Bar */}
            <div className="flex items-center justify-between border-b border-[#E6DEC8] bg-[#FBF9F3] px-5 py-3.5 sm:px-7">
              <div className="flex items-center gap-3">
                <span className="tabular-specs rounded-full bg-[#24160E] px-3 py-1 text-xs font-bold text-[#FBF9F3]">
                  {displayedSku}
                </span>
                {currentIndex >= 0 && (
                  <span className="tabular-specs text-xs font-semibold text-[#625246]">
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
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DCEAF8] bg-white text-[#24160E] transition-colors hover:bg-[#DCEAF8]"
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
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DCEAF8] bg-white text-[#24160E] transition-colors hover:bg-[#DCEAF8]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Đóng chi tiết thiết bị"
                  className="ml-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#24160E] text-[#FBF9F3] transition-colors hover:bg-[#3B261A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body (Uniform Seamless #FBF9F3 Canvas — Zero Inner Image Box) */}
            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8"
            >
              {/* Frameless Large Cutout on Uniform #FBF9F3 Canvas */}
              <div className="relative flex h-64 w-full items-center justify-center sm:h-80">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 h-8 w-[60%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(36,22,14,0.18)_0%,rgba(36,22,14,0)_100%)]"
                />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, scale: 0.95, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.22 }}
                    className="flex h-full w-full items-center justify-center"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      fallbackCategorySlug={product.categoryId}
                      loading="eager"
                      width={800}
                      height={800}
                      className="max-h-full max-w-[92%] object-contain"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Category & Title */}
              <div className="mt-5 border-t border-[#E6DEC8] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#DCEAF8] px-3 py-1 text-xs font-bold text-[#1F4368]">
                    {category?.name || 'Thiết bị công nghiệp'}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F4EFE4] px-3 py-1 text-xs font-bold text-[#24160E]">
                    <Zap aria-hidden="true" className="h-3.5 w-3.5 text-[#1F4368]" />
                    <span className="tabular-specs">{displayedVoltage}</span>
                  </span>
                </div>

                <h2
                  id="drawer-product-title"
                  className="mt-3 font-display text-2xl leading-[1.2] font-extrabold text-[#24160E] sm:text-3xl"
                >
                  {product.name}
                </h2>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F2C96B]/30 px-4 py-3">
                  <span className="text-xs font-semibold text-[#625246]">
                    Báo giá xuất xưởng / dự án:
                  </span>
                  <span className="font-display text-base font-extrabold text-[#24160E] sm:text-lg">
                    {priceInfo.text}
                  </span>
                </div>
              </div>

              {/* Interactive Variants (Soft Pill Capsules) */}
              {product.variants && product.variants.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2 text-xs font-bold text-[#625246]">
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
                          className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-[background-color,color,transform,border-color] duration-150 active:scale-95 ${
                            active
                              ? 'bg-[#24160E] text-[#FBF9F3] shadow-sm'
                              : 'border border-[#E6DEC8] bg-white text-[#24160E] hover:border-[#24160E]/30 hover:bg-[#EBF3FC]'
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
                  <span className="text-xs font-semibold text-[#625246]">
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
                        className={`h-6 w-6 cursor-pointer rounded-full border transition-transform ${
                          selectedSwatchIdx === idx
                            ? 'scale-110 border-[#24160E] ring-2 ring-[#F2C96B]'
                            : 'border-black/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Key Highlights */}
              {product.highlights.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xs font-bold tracking-wider uppercase text-[#625246]">
                    Đặc điểm vận hành nổi bật
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {product.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#24160E]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#F2C96B]"
                        />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Complete Technical Specification Table */}
              <div className="mt-6">
                <h3 className="text-xs font-bold tracking-wider uppercase text-[#625246]">
                  Bảng thông số kỹ thuật chuẩn Catalog
                </h3>
                <dl className="mt-2.5 divide-y divide-[#EFE9DC] rounded-2xl border border-[#E6DEC8] bg-white px-4">
                  <div className="grid grid-cols-12 py-2.5 text-sm">
                    <dt className="col-span-5 font-medium text-[#625246]">Mã sản phẩm</dt>
                    <dd className="tabular-specs col-span-7 font-bold text-[#24160E]">
                      {displayedSku}
                    </dd>
                  </div>
                  <div className="grid grid-cols-12 py-2.5 text-sm">
                    <dt className="col-span-5 font-medium text-[#625246]">Công suất</dt>
                    <dd className="tabular-specs col-span-7 font-bold text-[#24160E]">
                      {displayedPower}
                    </dd>
                  </div>
                  <div className="grid grid-cols-12 py-2.5 text-sm">
                    <dt className="col-span-5 font-medium text-[#625246]">Kích thước</dt>
                    <dd className="tabular-specs col-span-7 font-bold text-[#24160E]">
                      {displayedDimensions}
                    </dd>
                  </div>
                  {product.specs.map((spec) => (
                    <div key={spec.label} className="grid grid-cols-12 py-2.5 text-sm">
                      <dt className="col-span-5 pr-2 font-medium text-[#625246]">
                        {spec.label}
                      </dt>
                      <dd className="col-span-7 font-semibold text-[#24160E]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Sticky Bottom Contact & Quote Capsule Bar */}
            <div className="border-t border-[#E6DEC8] bg-[#F4EFE4] px-5 py-4 sm:px-8">
              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onAddToQuote(product, activeVariant);
                    setJustAdded(true);
                    window.setTimeout(() => setJustAdded(false), 1800);
                  }}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#24160E] px-4 py-2.5 text-xs font-bold text-[#FBF9F3] transition-colors hover:bg-[#3B261A] active:scale-[0.99]"
                >
                  {justAdded ? (
                    <>
                      <Check aria-hidden="true" className="h-3.5 w-3.5 text-[#F2C96B]" />
                      <span>Đã thêm mã {displayedSku} vào Phiếu báo giá</span>
                    </>
                  ) : (
                    <>
                      <Plus aria-hidden="true" className="h-3.5 w-3.5 text-[#F2C96B]" />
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
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#DCEAF8] px-4 py-2.5 text-xs font-bold text-[#1F4368] transition-colors hover:bg-[#CBE0F5]"
                  >
                    <ClipboardList aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Mở phiếu</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => void handleZaloQuote()}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#F2C96B] px-5 py-3 text-sm font-bold text-[#24160E] shadow-[0_6px_16px_rgba(242,201,107,0.38)] transition-colors hover:bg-[#E7B94E] active:scale-[0.99]"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  <span>Nhận báo giá mã {displayedSku} qua Zalo</span>
                </button>

                <a
                  href={`tel:${company.hotline}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E6DEC8] bg-white px-4 py-3 text-xs font-bold text-[#24160E] transition-colors hover:bg-[#DCEAF8]/50"
                >
                  <Phone aria-hidden="true" className="h-3.5 w-3.5 text-[#1F4368]" />
                  <span className="tabular-specs">{company.hotlineDisplay}</span>
                </a>

                <button
                  type="button"
                  aria-live="polite"
                  onClick={() => void handleCopySpec()}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#DCEAF8]/80 px-4 py-3 text-xs font-bold text-[#1F4368] transition-colors hover:bg-[#DCEAF8]"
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
