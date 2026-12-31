import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowDownRight,
  Flame,
  Layers,
  Snowflake,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { ProductImage } from '@/components/common/ProductImage';
import type { Category, CompanyConfig, Product, UseCaseTag } from '@/types/catalog';

export interface HeroFilterJumpPayload {
  type: 'stage' | 'category' | 'useCase';
  label: string;
  categoryIds?: string[];
  categoryId?: string;
  useCase?: UseCaseTag;
}

interface HeroProductionPipelineProps {
  products: Product[];
  categories: Category[];
  company: CompanyConfig;
  onJumpAndFilter: (payload: HeroFilterJumpPayload) => void;
}

interface PipelineStageConfig {
  id: string;
  stepNumber: string;
  shortTitle: string;
  fullTitle: string;
  processSummary: string;
  engineeringTag: string;
  accentColor: string;
  categoryIds: string[];
  showcaseProductIds: [string, string, string]; // [leftSupport, centerHero, rightSupport]
}

const PIPELINE_STAGES: PipelineStageConfig[] = [
  {
    id: 'stage-mixing',
    stepNumber: '01',
    shortTitle: 'Nhào & Đánh Bột',
    fullTitle: 'Khâu 01: Nhào Trộn Bột & Đánh Bông Nguyên Liệu',
    processSummary:
      'Khởi đầu mẻ bánh chuẩn: nhào bột mì kéo màng gluten dai mịn không nóng khối bột, đánh bông kem tươi trang trí và cốt trứng bông lan.',
    engineeringTag: 'Xoắn kép 2 tốc độ · Cối Inox 7L – 40L',
    accentColor: '#FF6B2C',
    categoryIds: ['may-tron-bot', 'may-danh-trung', 'may-danh-kem'],
    showcaseProductIds: [
      'may-danh-kem-joly-7l-ql-7600',
      'may-tron-bot-20l-hs-20',
      'may-danh-trung-30l-b30b',
    ],
  },
  {
    id: 'stage-forming',
    stepNumber: '02',
    shortTitle: 'Chia · Vê · Cán Bột',
    fullTitle: 'Khâu 02: Chia Định Lượng, Vê Tạo Hình & Cán Ngàn Lớp',
    processSummary:
      'Tự động hóa khâu tạo hình: chia 30–36 phần bột chuẩn từng gram trong vài giây, vê chặt ruột bánh mì và cán mỏng bơ ngàn lớp Croissant / vỏ bánh bao.',
    engineeringTag: 'Định lượng 30–180g · Băng tải đảo chiều',
    accentColor: '#F59E0B',
    categoryIds: ['may-chia-bot', 'may-ve-bot', 'may-can-bot'],
    showcaseProductIds: [
      'may-ve-bot-mot-nguoi-lam',
      'may-chia-bot-vo-tron-30-phan',
      'may-can-bot-de-ban-fdd-t450a-t520a',
    ],
  },
  {
    id: 'stage-baking',
    stepNumber: '03',
    shortTitle: 'Nướng & Hấp Chín',
    fullTitle: 'Khâu 03: Gia Nhiệt Nướng Đối Lưu, Lò Xoay & Hấp Chín',
    processSummary:
      'Trái tim của bếp bánh: kiểm soát nhiệt chuẩn 0–300°C kết hợp phun sương tự động giúp vỏ bánh nở giòn đồng đều mọi tầng khay hoặc hấp chín công nghiệp.',
    engineeringTag: 'Đối lưu phun sương 0–300°C · Điện 220V/380V & Gas',
    accentColor: '#EA580C',
    categoryIds: ['lo-nuong-banh', 'lo-xoay-cong-nghiep', 'tu-hap-banh-bao'],
    showcaseProductIds: [
      'lo-southstar-2-tang-4-khay-yxd-40c',
      'lo-doi-luu-5-khay-southstar-nfc-5d',
      'lo-xoay-cong-nghiep-nhap-khau',
    ],
  },
  {
    id: 'stage-display',
    stepNumber: '04',
    shortTitle: 'Bảo Quản & Trưng Bày',
    fullTitle: 'Khâu 04: Hoàn Thiện, Trữ Mát & Trưng Bày Lạnh SECOP Đức',
    processSummary:
      'Khép kín quy trình ra quầy bán: chà láng bánh kem phẳng mịn, cắt lát sandwich, trữ mát nguyên liệu và trưng bày qua mặt kính sấy nhiệt 5 mặt trong vắt.',
    engineeringTag: 'Block lạnh SECOP (Đức) · Sấy kính 5 mặt 2~10°C',
    accentColor: '#38BDF8',
    categoryIds: [
      'tu-trung-bay-banh-kem',
      'tu-mat-bao-quan',
      'thiet-bi-phu-kien-che-bien',
    ],
    showcaseProductIds: [
      'may-cha-lang-banh-kem-xm36',
      'tu-trung-bay-banh-kem-3-tang-say-5-mat',
      'tu-mat-bao-quan-2-canh-aroc',
    ],
  },
];

const QUICK_BUSINESS_MODELS: { tag: UseCaseTag; label: string }[] = [
  { tag: 'tiem-banh-ngot', label: 'Tiệm bánh ngọt & Sinh nhật' },
  { tag: 'xuong-banh-mi', label: 'Lò bánh mì chuyên nghiệp' },
  { tag: 'cafe-tra-sua', label: 'Quán Cafe & Pastry' },
  { tag: 'banh-bao-thuc-pham', label: 'Xưởng bánh bao & Hấp' },
];

const MECHANICAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeroProductionPipeline({
  products,
  categories,
  company,
  onJumpAndFilter,
}: HeroProductionPipelineProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [userPaused, setUserPaused] = useState<boolean>(false);

  // Tự động chạy tuần tự qua 4 công đoạn sản xuất (6s/bước) cho tới khi người dùng chủ động chạm/chọn
  useEffect(() => {
    if (userPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveStageIdx((prev) => (prev + 1) % PIPELINE_STAGES.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [userPaused]);

  const productById = useMemo(() => {
    const m = new Map<string, Product>();
    for (const p of products) m.set(p.id, p);
    return m;
  }, [products]);

  const categoryById = useMemo(() => {
    const m = new Map<string, Category>();
    for (const c of categories) m.set(c.id, c);
    return m;
  }, [categories]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const activeStage = PIPELINE_STAGES[activeStageIdx];

  const stageCategories = useMemo(
    () =>
      activeStage.categoryIds
        .map((id) => categoryById.get(id))
        .filter((c): c is Category => Boolean(c)),
    [activeStage.categoryIds, categoryById],
  );

  const stageTotalMachines = useMemo(
    () =>
      activeStage.categoryIds.reduce(
        (sum, id) => sum + (categoryCounts.get(id) ?? 0),
        0,
      ),
    [activeStage.categoryIds, categoryCounts],
  );

  // Bộ 3 thiết bị đại diện tách nền (2.5D Multi-Layer Ensemble — nét chấm phá từ Option 2)
  const stageTrio = useMemo(() => {
    const [leftId, centerId, rightId] = activeStage.showcaseProductIds;
    const fallbackItems = products.filter((p) =>
      activeStage.categoryIds.includes(p.categoryId),
    );
    const left = productById.get(leftId) || fallbackItems[1] || fallbackItems[0];
    const center = productById.get(centerId) || fallbackItems[0];
    const right = productById.get(rightId) || fallbackItems[2] || fallbackItems[0];
    return { left, center, right };
  }, [activeStage, productById, products]);

  // 2.5D Subtle Pointer Parallax & Dynamic Spotlight
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 110, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 110, damping: 24 });

  const centerShiftX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const centerShiftY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  const wingShiftX = useTransform(smoothX, [-0.5, 0.5], [16, -16]);
  const wingShiftY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  const spotX = useTransform(smoothX, [-0.5, 0.5], [35, 68]);
  const spotY = useTransform(smoothY, [-0.5, 0.5], [32, 66]);
  const ambientGlow = useMotionTemplate`radial-gradient(650px circle at ${spotX}% ${spotY}%, rgba(217, 93, 36, 0.17), rgba(255, 255, 255, 0.04) 45%, rgba(13, 14, 16, 0) 76%)`;

  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const StageIcon =
    activeStageIdx === 0
      ? UtensilsCrossed
      : activeStageIdx === 1
        ? Layers
        : activeStageIdx === 2
          ? Flame
          : Snowflake;

  return (
    <section
      id="may-chu-luc"
      ref={sectionRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="relative w-full overflow-hidden bg-[#0D0E10] pt-20 pb-8 text-[#F4F0E8] sm:pt-24 sm:pb-10"
    >
      {/* Cursor-Reactive Studio Spotlight */}
      <motion.div
        aria-hidden="true"
        style={{ background: ambientGlow }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Subtle Architectural Blueprint Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '110px 110px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-8">
        {/* PART 1 (20% — Light Touch of Option 2): Brand Positioning Manifesto & Quick Business Model Shortcuts */}
        <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#F49365]">
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{company.companyName} · GIẢI PHÁP DÂY CHUYỀN ĐỒNG BỘ</span>
            </div>
            <h1 className="mt-2 font-industrial text-3xl leading-[1.12] font-extrabold tracking-wide text-balance uppercase text-[#F8F5EE] sm:text-5xl xl:text-[54px]">
              Từ mẻ bột đầu tiên đến tủ bánh sáng đèn
            </h1>
          </div>

          {/* Lightweight Business Model Filter Shortcuts */}
          <div className="flex flex-col items-start gap-2 lg:items-end">
            <span className="text-[11px] font-medium text-[#9A958C]">
              Lọc nhanh danh mục theo mô hình mở tiệm:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_BUSINESS_MODELS.map((model) => (
                <button
                  key={model.tag}
                  type="button"
                  onClick={() =>
                    onJumpAndFilter({
                      type: 'useCase',
                      label: model.label,
                      useCase: model.tag,
                    })
                  }
                  className="border border-white/14 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#DDD8CE] transition-colors hover:border-[#D95D24] hover:bg-[#D95D24] hover:text-white"
                >
                  {model.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PART 2 (80% — Core Option 1): INTERACTIVE 4-STAGE PRODUCTION PIPELINE */}
        {/* Horizontal 4-Step Connected Energy Conduit Rail */}
        <div className="mt-6">
          <div className="relative grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {/* Background Connecting Conduit Line (Desktop) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-8 left-8 hidden h-[2px] -translate-y-1/2 bg-white/10 sm:block"
            >
              <motion.div
                animate={{
                  scaleX: (activeStageIdx + 1) / PIPELINE_STAGES.length,
                }}
                transition={{ duration: 0.55, ease: MECHANICAL_EASE }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#FF5B22] via-[#F59E0B] to-[#38BDF8]"
              />
            </div>

            {PIPELINE_STAGES.map((stage, idx) => {
              const isActive = idx === activeStageIdx;
              const isPassed = idx < activeStageIdx;
              const countInStage = stage.categoryIds.reduce(
                (acc, cid) => acc + (categoryCounts.get(cid) ?? 0),
                0,
              );

              return (
                <button
                  key={stage.id}
                  type="button"
                  onMouseEnter={() => {
                    setUserPaused(true);
                    setActiveStageIdx(idx);
                  }}
                  onClick={() => {
                    setUserPaused(true);
                    setActiveStageIdx(idx);
                  }}
                  className={`group relative z-10 flex flex-col justify-between overflow-hidden border p-3.5 text-left transition-colors sm:p-4 ${
                    isActive
                      ? 'border-[#D95D24] bg-[#17191F] text-white'
                      : 'border-white/10 bg-[#111317]/90 text-[#9F9A90] hover:border-white/25 hover:text-[#EAE5DC]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="pipeline-active-glow"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#FF5B22] to-[#F59E0B]"
                    />
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`tabular-specs inline-flex items-center gap-1.5 text-xs font-bold ${
                        isActive
                          ? 'text-[#FF7A3D]'
                          : isPassed
                            ? 'text-[#D8D3C9]'
                            : 'text-[#7D786F]'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isActive
                            ? 'animate-pulse bg-[#FF6B2C]'
                            : isPassed
                              ? 'bg-[#D95D24]/70'
                              : 'bg-white/20'
                        }`}
                      />
                      <span>BƯỚC {stage.stepNumber}</span>
                    </span>

                    <span className="tabular-specs text-[11px] text-[#8E8980]">
                      {countInStage} máy
                    </span>
                  </div>

                  <div className="mt-2 font-display text-sm font-bold sm:text-[15px]">
                    {stage.shortTitle}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Stage Split Showcase: Process Story & Category Jumps (Left) + 2.5D Multi-Machine Ensemble (Right) */}
        <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Left 5 Cols: Stage Role & Direct Category Filter Triggers */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: MECHANICAL_EASE }}
              >
                <div className="inline-flex items-center gap-2 border border-white/12 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#E0DBD1]">
                  <StageIcon aria-hidden="true" className="h-3.5 w-3.5 text-[#FF7A3D]" />
                  <span className="tabular-specs">{activeStage.engineeringTag}</span>
                </div>

                <h2 className="mt-3.5 font-industrial text-2xl leading-[1.14] font-extrabold tracking-wide uppercase text-white sm:text-4xl">
                  {activeStage.fullTitle}
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-[#B3AEA4]">
                  {activeStage.processSummary}
                </p>

                {/* Clickable Sub-Categories in This Workflow Stage */}
                <div className="mt-5">
                  <div className="mb-2 text-[11px] font-semibold tracking-wider uppercase text-[#8E8980]">
                    Các nhóm thiết bị thuộc công đoạn {activeStage.stepNumber} (Bấm để lọc xem ngay):
                  </div>

                  <div className="space-y-2">
                    {stageCategories.map((cat) => {
                      const count = categoryCounts.get(cat.id) ?? 0;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() =>
                            onJumpAndFilter({
                              type: 'category',
                              label: cat.name,
                              categoryId: cat.id,
                            })
                          }
                          className="group flex w-full items-center justify-between border border-white/12 bg-[#15171C] px-4 py-2.5 text-left transition-colors hover:border-[#D95D24] hover:bg-[#1C1F26]"
                        >
                          <div>
                            <div className="font-display text-sm font-bold text-[#F4F0E8] group-hover:text-[#FF8A54]">
                              {cat.name}
                            </div>
                            <div className="text-xs text-[#928D84]">{cat.accentBadge}</div>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#D95D24]">
                            <span className="tabular-specs">{count} mẫu</span>
                            <ArrowDownRight
                              aria-hidden="true"
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Stage Filter CTA */}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onJumpAndFilter({
                        type: 'stage',
                        label: activeStage.shortTitle,
                        categoryIds: activeStage.categoryIds,
                      })
                    }
                    className="inline-flex items-center gap-2 border-b-[3px] border-b-[#8C330C] bg-[#D95D24] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C04D18] active:translate-y-[1px]"
                  >
                    <span>
                      Xem cả {stageTotalMachines} thiết bị khâu {activeStage.shortTitle}
                    </span>
                    <ArrowDownRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right 7 Cols: 2.5D FRAMELESS MULTI-MACHINE ENSEMBLE STAGE */}
          <div className="relative order-1 flex min-h-[300px] items-center justify-center sm:min-h-[390px] lg:order-2 lg:col-span-7 lg:min-h-[430px]">
            {/* Giant Subtle Step Number Watermark Behind Ensemble */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.stepNumber}
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 0.06, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.5, ease: MECHANICAL_EASE }}
                className="pointer-events-none absolute font-industrial text-[200px] leading-none font-extrabold text-white select-none sm:text-[280px]"
              >
                {activeStage.stepNumber}
              </motion.div>
            </AnimatePresence>

            {/* Continuous Studio Floor Shadow Under the 3-Machine Lineup */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 h-12 w-[82%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0)_100%)] blur-md"
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.48, ease: MECHANICAL_EASE }}
                className="relative z-10 flex w-full items-end justify-center px-2"
              >
                {/* Left Supporting Machine (2.5D Background Layer — Clickable to Filter Its Category) */}
                {stageTrio.left && (
                  <motion.button
                    type="button"
                    style={{ x: wingShiftX, y: wingShiftY }}
                    whileHover={{ scale: 0.94, opacity: 1, y: -6 }}
                    onClick={() =>
                      onJumpAndFilter({
                        type: 'category',
                        label:
                          categoryById.get(stageTrio.left!.categoryId)?.shortName ||
                          stageTrio.left!.name,
                        categoryId: stageTrio.left!.categoryId,
                      })
                    }
                    title={`Bấm để lọc xem nhóm: ${
                      categoryById.get(stageTrio.left.categoryId)?.name ||
                      stageTrio.left.name
                    }`}
                    className="hidden h-[220px] w-[28%] shrink-0 cursor-pointer items-end justify-center opacity-70 transition-opacity sm:flex lg:h-[265px]"
                  >
                    <ProductImage
                      src={stageTrio.left.image}
                      alt={stageTrio.left.name}
                      fallbackCategorySlug={stageTrio.left.categoryId}
                      width={420}
                      height={420}
                      className="machine-drop-dark max-h-full max-w-full object-contain"
                    />
                  </motion.button>
                )}

                {/* Center Primary Showcase Machine (2.5D Foreground Layer) */}
                {stageTrio.center && (
                  <motion.button
                    type="button"
                    style={{ x: centerShiftX, y: centerShiftY }}
                    whileHover={{ scale: 1.035, y: -6 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                    onClick={() =>
                      onJumpAndFilter({
                        type: 'category',
                        label:
                          categoryById.get(stageTrio.center!.categoryId)?.shortName ||
                          stageTrio.center!.name,
                        categoryId: stageTrio.center!.categoryId,
                      })
                    }
                    title={`Bấm để lọc xem nhóm: ${
                      categoryById.get(stageTrio.center.categoryId)?.name ||
                      stageTrio.center.name
                    }`}
                    className="relative z-20 -mx-3 flex h-[275px] w-[78%] shrink-0 cursor-pointer flex-col items-center justify-end sm:h-[355px] sm:w-[48%] lg:h-[395px]"
                  >
                    <ProductImage
                      src={stageTrio.center.image}
                      alt={stageTrio.center.name}
                      fallbackCategorySlug={stageTrio.center.categoryId}
                      loading="eager"
                      fetchPriority="high"
                      width={760}
                      height={760}
                      className="machine-drop-dark max-h-full max-w-full object-contain"
                    />
                  </motion.button>
                )}

                {/* Right Supporting Machine (2.5D Background Layer) */}
                {stageTrio.right && (
                  <motion.button
                    type="button"
                    style={{ x: wingShiftX, y: wingShiftY }}
                    whileHover={{ scale: 0.94, opacity: 1, y: -6 }}
                    onClick={() =>
                      onJumpAndFilter({
                        type: 'category',
                        label:
                          categoryById.get(stageTrio.right!.categoryId)?.shortName ||
                          stageTrio.right!.name,
                        categoryId: stageTrio.right!.categoryId,
                      })
                    }
                    title={`Bấm để lọc xem nhóm: ${
                      categoryById.get(stageTrio.right.categoryId)?.name ||
                      stageTrio.right.name
                    }`}
                    className="hidden h-[220px] w-[28%] shrink-0 cursor-pointer items-end justify-center opacity-70 transition-opacity sm:flex lg:h-[265px]"
                  >
                    <ProductImage
                      src={stageTrio.right.image}
                      alt={stageTrio.right.name}
                      fallbackCategorySlug={stageTrio.right.categoryId}
                      width={420}
                      height={420}
                      className="machine-drop-dark max-h-full max-w-full object-contain"
                    />
                  </motion.button>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
