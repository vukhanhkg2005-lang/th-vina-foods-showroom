import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Layers, MessageCircle, ShieldCheck, Zap } from 'lucide-react';
import { ProductImage } from '@/components/common/ProductImage';
import type { CompanyConfig, Product } from '@/types/catalog';
import {
  buildProductInquiryText,
  buildZaloUrl,
  formatProductPrice,
} from '@/utils/format';

interface HeroFlagshipStageProps {
  products: Product[];
  company: CompanyConfig;
  totalCategories: number;
}

const MECHANICAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeroFlagshipStage({
  products,
  company,
  totalCategories,
}: HeroFlagshipStageProps) {
  const flagships = useMemo(() => {
    const ordered = products
      .filter((p) => typeof p.heroOrder === 'number')
      .sort((a, b) => (a.heroOrder ?? 99) - (b.heroOrder ?? 99));

    if (ordered.length >= 3) return ordered.slice(0, 3);

    const featured = products.filter((p) => p.featured);
    return (featured.length >= 3 ? featured : products).slice(0, 3);
  }, [products]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [userInteracted, setUserInteracted] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [copiedSku, setCopiedSku] = useState(false);

  const activeProduct = flagships[activeIndex] ?? flagships[0];

  useEffect(() => {
    setSelectedVariantId(activeProduct?.variants?.[0]?.id ?? '');
  }, [activeProduct?.id]);

  // Chuyển mẫu tự động chậm rãi (7.5s) và dừng ngay khi khách chủ động bấm chọn
  useEffect(() => {
    if (userInteracted || flagships.length <= 1) return;
    if (typeof window !== 'undefined') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % flagships.length);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [flagships.length, userInteracted]);

  if (!activeProduct) return null;

  const activeVariant =
    activeProduct.variants?.find((v) => v.id === selectedVariantId) ??
    activeProduct.variants?.[0] ??
    null;

  const displayedSku = activeVariant?.sku || activeProduct.sku;
  const displayedVoltage = activeVariant?.voltage || activeProduct.voltage;
  const displayedDimensions = activeVariant?.dimensions || activeProduct.dimensions;
  const displayedPower =
    activeVariant?.powerKw !== undefined
      ? `${activeVariant.powerKw} kW`
      : activeProduct.powerLabel;

  const formattedPrice = formatProductPrice(
    activeVariant?.price ?? activeProduct.price,
    company.priceDefaultLabel,
  );

  const handleDirectZaloInquiry = async () => {
    const inquiry = buildProductInquiryText(activeProduct, activeVariant);
    try {
      await navigator.clipboard.writeText(inquiry);
      setCopiedSku(true);
      window.setTimeout(() => setCopiedSku(false), 2600);
    } catch {
      // Clipboard không khả dụng trên một số webview cũ — vẫn mở Zalo bình thường
    }
    window.open(buildZaloUrl(company.zaloPhone), '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="may-chu-luc" className="scroll-mt-24 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[28px] border border-[#26272C] bg-[#141416] text-[#F6F2EA] shadow-[0_24px_60px_rgba(20,20,22,0.16)] sm:rounded-[32px]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Cột Trái: Định vị thương hiệu & Thanh chọn 3 dòng thiết bị chủ lực */}
          <div className="flex flex-col justify-between border-b border-white/10 p-6 sm:p-10 lg:col-span-6 lg:border-r lg:border-b-0 xl:p-12">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-medium text-[#D6D0C5]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D95D24]" />
                <span>{company.companyName}</span>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: MECHANICAL_EASE }}
                className="mt-5 font-display text-[28px] leading-[1.16] font-bold tracking-tight text-balance text-[#F8F5EE] sm:text-[38px] xl:text-[42px]"
              >
                Thiết bị làm bánh &amp; chế biến thực phẩm chuẩn công nghiệp
              </motion.h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#B6B0A6] sm:text-[15px]">
                Hệ thống lò nướng tầng, lò đối lưu phun sương, máy trộn bột xoắn ốc và tủ trưng bày bánh kem lốc lạnh SECOP Đức — cấu hình sẵn cho cả điện gia đình 220V lẫn nhà xưởng 380V.
              </p>
            </div>

            {/* Bộ chọn cơ khí 3 dòng máy chủ lực (Cảm hứng Aperture) */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between text-xs text-[#9C968C]">
                <span>Chọn dòng thiết bị tiêu biểu để xem cấu hình</span>
                <span className="tabular-specs">
                  {activeIndex + 1} / {flagships.length}
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Thiết bị tiêu biểu"
                className="flex flex-col gap-2"
              >
                {flagships.map((item, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      role="tab"
                      type="button"
                      aria-selected={isSelected}
                      onClick={() => {
                        setUserInteracted(true);
                        setActiveIndex(idx);
                      }}
                      className={`relative flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                        isSelected
                          ? 'border-white/22 text-white'
                          : 'border-white/8 bg-white/[0.02] text-[#ACA69C] hover:border-white/14 hover:bg-white/[0.04] hover:text-[#EAE5DC]'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="hero-flagship-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#23242A] to-[#1B1C21]"
                        />
                      )}

                      <span className="relative z-10 flex min-w-0 items-center gap-3">
                        <span
                          className={`tabular-specs flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                            isSelected
                              ? 'bg-[#D95D24] text-white'
                              : 'bg-white/8 text-[#9E988E]'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-display text-sm font-semibold">
                            {item.name}
                          </span>
                          <span className="block truncate text-xs text-[#9C968C]">
                            {item.capacityLabel}
                          </span>
                        </span>
                      </span>

                      <span className="tabular-specs relative z-10 shrink-0 rounded-md border border-white/10 bg-black/25 px-2 py-0.5 text-[11px] text-[#D7D2C9]">
                        {item.sku}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#danh-muc"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/16 bg-white/8 px-4 py-2.5 text-xs font-semibold text-[#F6F2EA] transition-colors hover:bg-white/14 sm:text-[13px]"
                >
                  <Layers className="h-4 w-4 text-[#D95D24]" />
                  <span>Xem toàn bộ {totalCategories} danh mục ({products.length} mẫu)</span>
                </a>
              </div>
            </div>
          </div>

          {/* Cột Phải: Bệ Trưng Bày Ánh Sáng Studio & Tùy Chỉnh Biến Thể Thực Tế */}
          <div className="relative flex flex-col justify-between bg-[radial-gradient(circle_at_50%_38%,rgba(234,228,217,0.14),rgba(20,20,22,0)_68%)] p-6 sm:p-10 lg:col-span-6 xl:p-12">
            {/* Top Technical Readout Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="tabular-specs rounded-lg bg-[#D95D24]/18 px-2.5 py-1 text-xs font-semibold text-[#F59B71]">
                  MÃ {displayedSku}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/6 px-2.5 py-1 text-xs text-[#DFDAD0]">
                  <Zap className="h-3 w-3 text-amber-400" />
                  <span className="tabular-specs">{displayedVoltage}</span>
                </span>
              </div>

              {activeProduct.origin && (
                <span className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1 text-xs text-[#C7C1B7]">
                  {activeProduct.origin}
                </span>
              )}
            </div>

            {/* Sân Khấu Ảnh Thiết Bị (Plinth Card sáng ấm tôn chi tiết Inox) */}
            <div className="my-5 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProduct.id}
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: -8 }}
                  transition={{ duration: 0.36, ease: MECHANICAL_EASE }}
                  className="relative flex h-[250px] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/14 bg-gradient-to-b from-[#DCE1E4] via-[#EAEEF0] to-[#DFE4E7] p-4 shadow-inner sm:h-[300px]"
                >
                  <ProductImage
                    src={activeProduct.image}
                    alt={activeProduct.name}
                    fallbackCategorySlug={activeProduct.categoryId}
                    loading="eager"
                    fetchPriority="high"
                    className="max-h-full max-w-full rounded-xl object-contain mix-blend-multiply"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Nút Chọn Quy Cách Xúc Giác (Cảm hứng Work Louder / Autoforge) */}
            <div>
              {activeProduct.variants && activeProduct.variants.length > 0 && (
                <div className="mb-4">
                  <div className="mb-2 text-xs text-[#A59F95]">
                    Chọn cấu hình để đối chiếu thông số &amp; hỏi giá:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeProduct.variants.map((variant) => {
                      const active = variant.id === activeVariant?.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => {
                            setUserInteracted(true);
                            setSelectedVariantId(variant.id);
                          }}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] ${
                            active
                              ? 'border-[#D95D24] bg-[#D95D24] text-white shadow-sm'
                              : 'border-white/14 bg-white/6 text-[#DCD6CC] hover:border-white/25 hover:bg-white/10'
                          }`}
                        >
                          {variant.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Lưới 3 Thông Số Cốt Lõi + Hành Động Báo Giá 1 Chạm */}
              <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-[#1B1C20] p-3.5">
                <div>
                  <div className="text-[11px] text-[#9A948A]">Công suất</div>
                  <div className="tabular-specs mt-0.5 truncate text-xs font-semibold text-[#F6F2EA] sm:text-sm">
                    {displayedPower}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#9A948A]">Kích thước (mm)</div>
                  <div
                    className="tabular-specs mt-0.5 truncate text-xs font-semibold text-[#F6F2EA] sm:text-sm"
                    title={displayedDimensions}
                  >
                    {displayedDimensions}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#9A948A]">Báo giá hiện tại</div>
                  <div
                    className={`mt-0.5 truncate text-xs font-semibold sm:text-sm ${
                      formattedPrice.isContact
                        ? 'text-[#F59B71]'
                        : 'tabular-specs text-emerald-400'
                    }`}
                  >
                    {formattedPrice.text}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => void handleDirectZaloInquiry()}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D95D24] px-5 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#BF4D19] active:scale-[0.98]"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  <span>Nhận báo giá mã {displayedSku} qua Zalo</span>
                </button>

                <button
                  type="button"
                  aria-live="polite"
                  onClick={async () => {
                    const text = buildProductInquiryText(activeProduct, activeVariant);
                    try {
                      await navigator.clipboard.writeText(text);
                      setCopiedSku(true);
                      window.setTimeout(() => setCopiedSku(false), 2200);
                    } catch {
                      // ignore
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/14 bg-white/6 px-4 py-3 text-xs font-medium text-[#E5DFD5] transition-colors hover:bg-white/12"
                  title="Sao chép thông tin mã máy để gửi tin nhắn"
                >
                  {copiedSku ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Đã chép mã máy</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Chép thông tin máy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
