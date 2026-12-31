import { useEffect, useMemo, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowDown, ArrowDownRight } from 'lucide-react';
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

interface StageSlot {
  categoryId: string;
  representativeProductId: string;
}

interface PipelineStage {
  id: string;
  step: string;
  label: string;
  slots: [StageSlot, StageSlot, StageSlot];
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'stage-1',
    step: '01',
    label: 'Nhào & Đánh Bột',
    slots: [
      { categoryId: 'may-tron-bot', representativeProductId: 'may-tron-bot-20l-hs-20' },
      { categoryId: 'may-danh-trung', representativeProductId: 'may-danh-trung-20l-b20g' },
      { categoryId: 'may-danh-kem', representativeProductId: 'may-danh-kem-joly-7l-ql-7600' },
    ],
  },
  {
    id: 'stage-2',
    step: '02',
    label: 'Chia · Vê · Cán Bột',
    slots: [
      { categoryId: 'may-chia-bot', representativeProductId: 'may-chia-bot-vo-tron-30-phan' },
      { categoryId: 'may-ve-bot', representativeProductId: 'may-ve-bot-mot-nguoi-lam' },
      { categoryId: 'may-can-bot', representativeProductId: 'may-can-bot-de-ban-fdd-t450a-t520a' },
    ],
  },
  {
    id: 'stage-3',
    step: '03',
    label: 'Nướng & Hấp Chín',
    slots: [
      { categoryId: 'lo-nuong-banh', representativeProductId: 'lo-doi-luu-5-khay-southstar-nfc-5d' },
      { categoryId: 'lo-xoay-cong-nghiep', representativeProductId: 'lo-xoay-cong-nghiep-nhap-khau' },
      { categoryId: 'tu-hap-banh-bao', representativeProductId: 'tu-hap-banh-bao-song-nhap-khau' },
    ],
  },
  {
    id: 'stage-4',
    step: '04',
    label: 'Tủ Lạnh & Hoàn Thiện',
    slots: [
      {
        categoryId: 'tu-trung-bay-banh-kem',
        representativeProductId: 'tu-trung-bay-banh-kem-3-tang-say-5-mat',
      },
      { categoryId: 'tu-mat-bao-quan', representativeProductId: 'tu-mat-bao-quan-2-canh-aroc' },
      {
        categoryId: 'thiet-bi-phu-kien-che-bien',
        representativeProductId: 'may-cha-lang-banh-kem-xm36',
      },
    ],
  },
];

const MECHANICAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeroProductionPipeline({
  products,
  categories,
  onJumpAndFilter,
}: HeroProductionPipelineProps) {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [userPaused, setUserPaused] = useState<boolean>(false);

  // Tự chuyển nhẹ nhàng qua 4 bước cho đến khi khách chủ động bấm chọn
  useEffect(() => {
    if (userPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PIPELINE_STAGES.length);
    }, 6500);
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

  const activeStage = PIPELINE_STAGES[activeIdx];

  const resolvedSlots = useMemo(() => {
    return activeStage.slots.map((slot) => {
      const cat = categoryById.get(slot.categoryId);
      const rep =
        productById.get(slot.representativeProductId) ||
        products.find((p) => p.categoryId === slot.categoryId);
      const count = categoryCounts.get(slot.categoryId) ?? 0;
      return {
        categoryId: slot.categoryId,
        shortName: cat?.shortName || 'Thiết bị',
        image: rep?.image || cat?.image || '/images/categories/lo-nuong-banh.webp',
        count,
      };
    });
  }, [activeStage, categoryById, categoryCounts, productById, products]);

  // Cursor spotlight nhẹ nhàng tôn bề mặt máy Inox
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 110, damping: 26 });
  const smoothY = useSpring(pointerY, { stiffness: 110, damping: 26 });
  const spotX = useTransform(smoothX, [-0.5, 0.5], [30, 70]);
  const spotY = useTransform(smoothY, [-0.5, 0.5], [35, 65]);
  const ambientGlow = useMotionTemplate`radial-gradient(620px circle at ${spotX}% ${spotY}%, rgba(217, 93, 36, 0.16), rgba(255, 255, 255, 0.04) 45%, rgba(13, 14, 16, 0) 76%)`;

  return (
    <section
      id="may-chu-luc"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
        pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
      }}
      onMouseLeave={() => {
        pointerX.set(0);
        pointerY.set(0);
      }}
      className="relative w-full overflow-hidden bg-[#0D0E10] pt-22 pb-10 text-[#F4F0E8] sm:pt-26 sm:pb-12"
    >
      <motion.div
        aria-hidden="true"
        style={{ background: ambientGlow }}
        className="pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-8">
        {/* 1. TIÊU ĐỀ NGẮN GỌN & HƯỚNG DẪN 1 DÒNG DUY NHẤT */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-industrial text-3xl leading-[1.12] font-extrabold tracking-wide uppercase text-white sm:text-5xl">
            Từ mẻ bột đầu tiên đến tủ bánh sáng đèn
          </h1>
          <p className="mt-2.5 text-xs text-[#A7A298] sm:text-sm">
            Chọn <strong className="text-white">1 trong 4 công đoạn</strong> bên dưới, sau đó bấm thẳng vào nhóm máy bạn cần xem giá
          </p>
        </div>

        {/* 2. THANH 4 BƯỚC RÕ RÀNG — BẤM ĐỔI CÔNG ĐOẠN */}
        <div className="mx-auto mt-6 max-w-4xl">
          <div
            role="tablist"
            aria-label="4 công đoạn làm bánh"
            className="relative grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3"
          >
            {/* Đường mạch nối 4 bước trên Desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-10 left-10 hidden h-[2px] -translate-y-1/2 bg-white/10 sm:block"
            >
              <motion.div
                animate={{ scaleX: (activeIdx + 1) / PIPELINE_STAGES.length }}
                transition={{ duration: 0.45, ease: MECHANICAL_EASE }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#FF5B22] to-[#F59E0B]"
              />
            </div>

            {PIPELINE_STAGES.map((stage, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={stage.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => {
                    setUserPaused(true);
                    setActiveIdx(idx);
                  }}
                  className={`relative z-10 flex cursor-pointer items-center justify-center gap-2 border px-3 py-3 text-center transition-colors sm:py-3.5 ${
                    isActive
                      ? 'border-[#FF6B2C] bg-[#1A1D24] text-white shadow-[0_8px_24px_rgba(217,93,36,0.22)]'
                      : 'border-white/12 bg-[#121418] text-[#9A958C] hover:border-white/28 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="hero-step-indicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-[#FF6B2C]"
                    />
                  )}
                  <span
                    className={`tabular-specs text-xs font-extrabold ${
                      isActive ? 'text-[#FF7A3D]' : 'text-[#706B63]'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <span className="font-display text-xs font-bold sm:text-[13px]">
                    {stage.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. SÂN KHẤU 3 NHÓM MÁY TRỰC QUAN — BẤM THẲNG VÀO MÁY ĐỂ XEM DANH SÁCH */}
        <div className="mt-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.36, ease: MECHANICAL_EASE }}
              className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5"
            >
              {resolvedSlots.map((slot, slotIdx) => (
                <motion.button
                  key={slot.categoryId}
                  type="button"
                  whileHover="hovered"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.38,
                    delay: slotIdx * 0.05,
                    ease: MECHANICAL_EASE,
                  }}
                  onClick={() =>
                    onJumpAndFilter({
                      type: 'category',
                      label: slot.shortName,
                      categoryId: slot.categoryId,
                    })
                  }
                  className="group relative flex cursor-pointer flex-col items-center justify-between border border-white/10 bg-white/[0.025] px-5 pt-6 pb-5 text-center transition-colors duration-200 hover:border-[#FF6B2C] hover:bg-white/[0.05]"
                >
                  {/* Ảnh máy tách nền cỡ lớn không khung */}
                  <div className="relative flex h-52 w-full items-center justify-center sm:h-64">
                    <motion.div
                      aria-hidden="true"
                      variants={{ hovered: { scaleX: 0.85, opacity: 0.5 } }}
                      className="pointer-events-none absolute bottom-1 h-7 w-[60%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0)_100%)] blur-xs"
                    />
                    <motion.div
                      variants={{ hovered: { y: -10, scale: 1.06 } }}
                      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                      className="flex h-full w-full items-center justify-center"
                    >
                      <ProductImage
                        src={slot.image}
                        alt={slot.shortName}
                        fallbackCategorySlug={slot.categoryId}
                        loading="eager"
                        width={520}
                        height={520}
                        className="machine-drop-dark max-h-full max-w-[88%] object-contain"
                      />
                    </motion.div>
                  </div>

                  {/* Nhãn Tên Nhóm Máy + Nút Hành Động Gọn Rõ */}
                  <div className="mt-4 flex w-full items-center justify-between border-t border-white/10 pt-3.5">
                    <span className="font-display text-base font-bold text-white group-hover:text-[#FF854D]">
                      {slot.shortName}
                    </span>

                    <span className="inline-flex items-center gap-1 bg-white/8 px-2.5 py-1 text-xs font-semibold text-[#E5E0D7] transition-colors group-hover:bg-[#D95D24] group-hover:text-white">
                      <span className="tabular-specs">Xem {slot.count} mẫu</span>
                      <ArrowDownRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 4. NÚT CUỘN XUỐNG TOÀN BỘ 70 MÁY ĐƠN GIẢN */}
        <div className="mt-6 flex justify-center">
          <a
            href="#danh-muc"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#B5B0A6] transition-colors hover:text-white"
          >
            <span>Hoặc kéo xuống xem toàn bộ {products.length} thiết bị</span>
            <ArrowDown aria-hidden="true" className="h-3.5 w-3.5 text-[#FF6B2C]" />
          </a>
        </div>
      </div>
    </section>
  );
}
