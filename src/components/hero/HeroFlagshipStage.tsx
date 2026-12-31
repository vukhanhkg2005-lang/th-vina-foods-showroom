import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  MessageCircle,
  Plus,
  Zap,
} from 'lucide-react';
import { ProductImage } from '@/components/common/ProductImage';
import type { CompanyConfig, Product, ProductVariant } from '@/types/catalog';
import {
  buildProductInquiryText,
  buildZaloUrl,
  formatProductPrice,
} from '@/utils/format';

interface HeroFlagshipStageProps {
  products: Product[];
  company: CompanyConfig;
  totalCategories: number;
  onInspectProduct?: (product: Product) => void;
  onAddToQuote?: (product: Product, variant?: ProductVariant | null) => void;
}

const MECHANICAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const HERO_FLAGSHIP_IDS = [
  'lo-doi-luu-5-khay-southstar-nfc-5d',
  'tu-trung-bay-banh-kem-3-tang-say-5-mat',
  'may-tron-bot-20l-hs-20',
  'lo-xoay-cong-nghiep-nhap-khau',
  'tu-hap-banh-bao-song-nhap-khau',
];

export function HeroFlagshipStage({
  products,
  company,
  totalCategories,
  onInspectProduct,
  onAddToQuote,
}: HeroFlagshipStageProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  const flagships = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    const picked = HERO_FLAGSHIP_IDS.map((id) => byId.get(id)).filter(
      (x): x is Product => Boolean(x),
    );
    if (picked.length >= 4) return picked;
    const featured = products.filter((p) => p.featured);
    return (featured.length >= 4 ? featured : products).slice(0, 5);
  }, [products]);

  const [[activeIndex, direction], setSlide] = useState<[number, number]>([0, 1]);
  const [userInteracted, setUserInteracted] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [copiedSku, setCopiedSku] = useState(false);
  const [addedHeroQuote, setAddedHeroQuote] = useState(false);

  const activeProduct = flagships[activeIndex] ?? flagships[0];

  useEffect(() => {
    setSelectedVariantId(activeProduct?.variants?.[0]?.id ?? '');
  }, [activeProduct?.id]);

  // Auto-advance turntable every 6.8s until buyer interacts
  useEffect(() => {
    if (userInteracted || flagships.length <= 1) return;
    if (typeof window !== 'undefined') {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    }
    const timer = window.setInterval(() => {
      setSlide(([prev]) => [(prev + 1) % flagships.length, 1]);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [flagships.length, userInteracted]);

  const goToIndex = (nextIdx: number) => {
    if (nextIdx === activeIndex || flagships.length === 0) return;
    const wrapped = (nextIdx + flagships.length) % flagships.length;
    const dir = wrapped > activeIndex ? 1 : -1;
    setUserInteracted(true);
    setSlide([wrapped, dir]);
  };

  // Interactive Cursor Studio Spotlight & 2.5D Counter-Parallax
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 24 });

  const ghostX = useTransform(smoothX, [-0.5, 0.5], [22, -22]);
  const ghostY = useTransform(smoothY, [-0.5, 0.5], [12, -12]);
  const machineX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const machineY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  const spotPercentX = useTransform(smoothX, [-0.5, 0.5], [38, 68]);
  const spotPercentY = useTransform(smoothY, [-0.5, 0.5], [34, 62]);
  const dynamicSpotlight = useMotionTemplate`radial-gradient(640px circle at ${spotPercentX}% ${spotPercentY}%, rgba(217, 93, 36, 0.16), rgba(235, 230, 220, 0.06) 42%, rgba(13, 14, 16, 0) 76%)`;

  // Scroll-Linked Stage Depth
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const stageScrollY = useTransform(scrollYProgress, [0, 1], [0, 75]);
  const stageScrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);
  const dialScrollRotate = useTransform(scrollYProgress, [0, 1], [0, 54]);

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

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const handleDirectZaloInquiry = async () => {
    const inquiry = buildProductInquiryText(activeProduct, activeVariant);
    try {
      await navigator.clipboard.writeText(inquiry);
      setCopiedSku(true);
      window.setTimeout(() => setCopiedSku(false), 2600);
    } catch {
      // ignore
    }
    window.open(buildZaloUrl(company.zaloPhone), '_blank', 'noopener,noreferrer');
  };

  const dialRotationDeg = activeIndex * 72;

  return (
    <section
      id="may-chu-luc"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full overflow-hidden bg-[#0D0E10] pt-18 pb-6 text-[#F4F0E8] sm:pt-20 sm:pb-8"
    >
      {/* Dynamic Cursor-Tracking Tungsten & Brushed-Steel Studio Light */}
      <motion.div
        aria-hidden="true"
        style={{ background: dynamicSpotlight }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Subtle Architectural Hairline Grid Lines (Devialet / Aperture Blueprint) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '120px 120px',
        }}
      />

      {/* 2.5D Monumental Ghost SKU Typography Behind the Machine */}
      <motion.div
        aria-hidden="true"
        style={{ x: ghostX, y: ghostY }}
        className="pointer-events-none absolute inset-x-0 top-[24%] flex select-none items-center justify-center lg:justify-end lg:pr-[6%]"
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={displayedSku}
            initial={{ opacity: 0, y: 26, letterSpacing: '0.06em' }}
            animate={{ opacity: 0.065, y: 0, letterSpacing: '0.01em' }}
            exit={{ opacity: 0, y: -22 }}
            transition={{ duration: 0.55, ease: MECHANICAL_EASE }}
            className="font-industrial text-[110px] leading-none font-extrabold whitespace-nowrap text-white sm:text-[175px] xl:text-[230px]"
          >
            {displayedSku}
          </motion.span>
        </AnimatePresence>
      </motion.div>

      <div className="relative z-10 mx-auto flex max-w-[1400px] flex-col justify-between px-4 sm:px-8">
        {/* Main Asymmetric 12-Col Stage */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* LEFT (5 Cols): Industrial Editorial Typography & Hardware Keycap Controls */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <div className="flex items-center gap-3 text-xs text-[#A5A097]">
              <span className="tabular-specs inline-block border border-[#D95D24]/60 bg-[#D95D24]/15 px-2 py-0.5 font-semibold text-[#F49365]">
                0{activeIndex + 1} / 0{flagships.length}
              </span>
              <span className="h-[1px] w-8 bg-white/20" />
              <span>{company.companyName}</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeProduct.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.42, ease: MECHANICAL_EASE }}
              >
                <h1 className="mt-3 font-industrial text-3xl leading-[1.14] font-extrabold tracking-wide text-balance uppercase text-[#F7F3EC] sm:text-4xl xl:text-[50px]">
                  {activeProduct.name}
                </h1>

                <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#B2ADA3]">
                  {activeProduct.highlights.join(' — ')}.
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Work Louder Tactile Beveled Hardware Keycap Variant Switcher */}
            {activeProduct.variants && activeProduct.variants.length > 0 && (
              <div className="mt-6">
                <div className="mb-2.5 text-[11px] font-medium tracking-wider uppercase text-[#8E8980]">
                  Cấu hình tùy chọn (Bấm để đổi thông số kỹ thuật)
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
                        className={`border px-3.5 py-2 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-100 active:translate-y-[2px] ${
                          active
                            ? 'border-[#F28C5A] border-b-[3px] border-b-[#8C330C] bg-[#D95D24] text-white'
                            : 'border-white/15 border-b-[3px] border-b-black/70 bg-[#181A20] text-[#D4CFC6] hover:border-white/30 hover:bg-[#20232B]'
                        }`}
                      >
                        {variant.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Animated Rolling Technical Readout Table (2x2 Clean Matrix — Zero Ellipsis Clipping) */}
            <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 border-y border-white/12 py-3">
              {[
                { label: 'Mã thiết bị', val: displayedSku, highlight: false },
                { label: 'Nguồn điện', val: displayedVoltage, highlight: false },
                { label: 'Công suất', val: displayedPower, highlight: false },
                {
                  label: 'Chính sách giá',
                  val: formattedPrice.text,
                  highlight: true,
                },
              ].map((cell) => (
                <div key={cell.label} className="min-w-0">
                  <div className="text-[11px] text-[#8E8980]">{cell.label}</div>
                  <div className="mt-0.5 overflow-hidden">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div
                        key={cell.val}
                        initial={{ y: 12, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -12, opacity: 0 }}
                        transition={{ duration: 0.24, ease: MECHANICAL_EASE }}
                        className={`text-xs leading-snug font-semibold sm:text-[13px] ${
                          cell.highlight
                            ? 'text-[#F39264]'
                            : 'tabular-specs text-[#F7F3EC]'
                        }`}
                      >
                        {cell.val}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 text-xs text-[#8E8980]">
              Kích thước phủ bì:{' '}
              <span className="tabular-specs text-[#D6D1C8]">{displayedDimensions}</span>
              {' · '}Quy cách:{' '}
              <span className="text-[#D6D1C8]">{activeProduct.capacityLabel}</span>
            </div>

            {/* Action Bar */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleDirectZaloInquiry()}
                className="inline-flex items-center justify-center gap-2.5 border-b-[3px] border-b-[#8C330C] bg-[#D95D24] px-6 py-3.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#C04D18] active:translate-y-[2px]"
              >
                <MessageCircle aria-hidden="true" className="h-4 w-4" />
                <span>Nhận báo giá mã {displayedSku}</span>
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
                className="inline-flex items-center justify-center gap-2 border border-white/18 bg-white/[0.04] px-4 py-3.5 text-xs font-semibold text-[#E7E2D8] transition-colors hover:border-white/35 hover:bg-white/[0.09]"
              >
                {copiedSku ? (
                  <>
                    <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Đã chép mã {displayedSku}</span>
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Chép mã hỏi giá</span>
                  </>
                )}
              </button>

              {onAddToQuote && (
                <button
                  type="button"
                  onClick={() => {
                    onAddToQuote(activeProduct, activeVariant);
                    setAddedHeroQuote(true);
                    window.setTimeout(() => setAddedHeroQuote(false), 1600);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 border border-[#D95D24]/60 bg-[#D95D24]/14 px-4 py-3.5 text-xs font-semibold text-[#F7B08E] transition-colors hover:bg-[#D95D24] hover:text-white"
                >
                  {addedHeroQuote ? (
                    <>
                      <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Đã thêm vào phiếu</span>
                    </>
                  ) : (
                    <>
                      <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Thêm vào phiếu báo giá</span>
                    </>
                  )}
                </button>
              )}

              {onInspectProduct && (
                <button
                  type="button"
                  onClick={() => onInspectProduct(activeProduct)}
                  className="border border-white/18 bg-white/[0.04] px-4 py-3.5 text-xs font-semibold text-[#F4F0E8] transition-colors hover:border-[#D95D24] hover:bg-white/[0.09]"
                >
                  Bảng thông số đầy đủ
                </button>
              )}

              <a
                href="#danh-muc"
                className="px-2 py-2 text-xs font-medium text-[#A9A39A] underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-[#D95D24]"
              >
                Tra cứu toàn bộ {products.length} máy ({totalCategories} nhóm)
              </a>
            </div>
          </div>

          {/* RIGHT (7 Cols): FRAMELESS OVERSIZED MECHANICAL TURNTABLE STAGE */}
          <div className="relative order-1 flex min-h-[320px] items-center justify-center sm:min-h-[410px] lg:order-2 lg:col-span-7 lg:min-h-[460px]">
            {/* Rotating Calibrated SVG Engineering Degree Wheel (Aperture Signature) */}
            <motion.div
              aria-hidden="true"
              animate={{ rotate: dialRotationDeg }}
              style={{ rotate: dialScrollRotate }}
              transition={{ type: 'spring', stiffness: 85, damping: 20 }}
              className="pointer-events-none absolute flex items-center justify-center"
            >
              <svg
                viewBox="0 0 600 600"
                className="h-[350px] w-[350px] text-white/[0.13] sm:h-[490px] sm:w-[490px] xl:h-[560px] xl:w-[560px]"
              >
                <circle
                  cx="300"
                  cy="300"
                  r="278"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="3 9"
                />
                <circle
                  cx="300"
                  cy="300"
                  r="224"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.75"
                />
                {Array.from({ length: 12 }).map((_, i) => {
                  const angle = (i * 30 * Math.PI) / 180;
                  const x1 = 300 + Math.cos(angle) * 264;
                  const y1 = 300 + Math.sin(angle) * 264;
                  const x2 = 300 + Math.cos(angle) * 284;
                  const y2 = 300 + Math.sin(angle) * 284;
                  return (
                    <line
                      key={i}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={i % 3 === 0 ? '#D95D24' : 'currentColor'}
                      strokeWidth={i % 3 === 0 ? '2' : '1'}
                    />
                  );
                })}
              </svg>
            </motion.div>

            {/* Physical Studio Floor Contact Shadow Ellipse (Seamless — ZERO Frame!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 h-12 w-[68%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0)_100%)] blur-md"
            />

            {/* FRAMELESS OVERSIZED TRANSPARENT CUTOUT + DRAG/SWIPE TURNTABLE */}
            <motion.div
              style={{
                x: machineX,
                y: stageScrollY,
                scale: stageScrollScale,
              }}
              className="relative z-10 flex w-full items-center justify-center"
            >
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={activeProduct.id}
                  custom={direction}
                  initial={{
                    opacity: 0,
                    x: direction * 110,
                    scale: 0.88,
                    filter: 'blur(8px)',
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    scale: 1,
                    filter: 'blur(0px)',
                  }}
                  exit={{
                    opacity: 0,
                    x: direction * -95,
                    scale: 0.9,
                    filter: 'blur(6px)',
                  }}
                  transition={{ duration: 0.52, ease: MECHANICAL_EASE }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -55) {
                      goToIndex(activeIndex + 1);
                    } else if (info.offset.x > 55) {
                      goToIndex(activeIndex - 1);
                    }
                  }}
                  style={{ y: machineY }}
                  className="relative flex h-[290px] w-full cursor-grab items-center justify-center active:cursor-grabbing sm:h-[390px] lg:h-[440px]"
                >
                  <ProductImage
                    src={activeProduct.image}
                    alt={activeProduct.name}
                    fallbackCategorySlug={activeProduct.categoryId}
                    loading="eager"
                    fetchPriority="high"
                    width={860}
                    height={860}
                    className="machine-drop-dark pointer-events-none max-h-full max-w-[90%] object-contain select-none"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Floating Technical Callout Beacons (Desktop) */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeProduct.id}-callouts`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, delay: 0.18 }}
                  className="pointer-events-none hidden sm:block"
                >
                  <div className="absolute top-6 right-2 flex items-center gap-2 border border-white/14 bg-[#14161B]/88 px-3 py-1.5 backdrop-blur-md">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#D95D24]" />
                    <span className="tabular-specs text-[11px] font-medium text-[#EAE5DC]">
                      {activeProduct.capacityLabel}
                    </span>
                  </div>

                  <div className="absolute bottom-8 left-2 flex items-center gap-1.5 border border-white/14 bg-[#14161B]/88 px-3 py-1.5 backdrop-blur-md">
                    <Zap aria-hidden="true" className="h-3.5 w-3.5 text-[#F49365]" />
                    <span className="tabular-specs text-[11px] font-medium text-[#EAE5DC]">
                      {displayedVoltage} · {displayedPower}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>

        {/* BOTTOM CALIBRATED 5-MACHINE TURNTABLE DOCK (Frameless Transparent Thumbnails!) */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between gap-4">
            <div className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto pb-1 sm:gap-3">
              {flagships.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    className={`group relative flex shrink-0 items-center gap-3 border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-[#D95D24] bg-white/[0.06] text-white'
                        : 'border-white/8 bg-transparent text-[#8F8A81] hover:border-white/20 hover:text-[#DED9CF]'
                    }`}
                  >
                    {/* Frameless miniature transparent cutout directly on dark dock */}
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center">
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        fallbackCategorySlug={item.categoryId}
                        width={96}
                        height={96}
                        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                    <div className="hidden pr-1 sm:block">
                      <div className="tabular-specs text-[10px] font-semibold text-[#D95D24]">
                        {item.sku}
                      </div>
                      <div className="max-w-[155px] truncate text-xs font-semibold">
                        {item.name}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Calibrated Mechanical Prev / Next Paddles */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => goToIndex(activeIndex - 1)}
                aria-label="Thiết bị trước"
                className="flex h-11 w-11 items-center justify-center border border-white/15 bg-[#16181E] text-[#E6E1D7] transition-colors hover:border-[#D95D24] hover:text-white active:translate-y-[1px]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goToIndex(activeIndex + 1)}
                aria-label="Thiết bị tiếp theo"
                className="flex h-11 w-11 items-center justify-center border border-white/15 bg-[#16181E] text-[#E6E1D7] transition-colors hover:border-[#D95D24] hover:text-white active:translate-y-[1px]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
