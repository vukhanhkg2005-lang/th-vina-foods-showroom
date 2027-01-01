import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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

  return (
    <section
      id="may-chu-luc"
      style={{
        backgroundImage:
          'radial-gradient(640px circle at 88% 12%, rgba(199, 221, 245, 0.58), transparent 65%), radial-gradient(560px circle at 10% 88%, rgba(247, 223, 156, 0.44), transparent 65%)',
      }}
      className="relative w-full overflow-hidden bg-[#FBF9F3] pt-8 pb-10 text-[#24160E] sm:pt-11 sm:pb-14"
    >
      <div className="relative z-10 mx-auto max-w-[1340px] px-4 sm:px-6">
        {/* 1. Tiêu đề thoáng sáng & chỉ dẫn 1 dòng */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-3xl leading-[1.18] font-extrabold tracking-tight text-balance text-[#24160E] sm:text-5xl">
            Từ mẻ bột đầu tiên đến tủ bánh sáng đèn
          </h1>
          <p className="mt-2.5 text-xs text-[#625246] sm:text-sm">
            Chọn <strong className="text-[#24160E]">1 trong 4 công đoạn</strong> bên dưới, sau đó chạm vào nhóm máy bạn cần xem báo giá
          </p>
        </div>

        {/* 2. Thanh Viên Thuốc (Segmented Pill Capsule) màu Xanh Trời Sớm #DCEAF8 */}
        <div className="mx-auto mt-6 flex max-w-3xl justify-center">
          <div
            role="tablist"
            aria-label="4 công đoạn làm bánh"
            className="grid w-full grid-cols-2 gap-1.5 rounded-3xl bg-[#DCEAF8] p-1.5 shadow-[inset_0_1px_2px_rgba(31,67,104,0.08)] sm:grid-cols-4 sm:rounded-full"
          >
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
                  className={`relative flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 py-2.5 text-center transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-[#284B70] hover:text-[#24160E]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="hero-patisserie-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="pointer-events-none absolute inset-0 rounded-full bg-[#24160E] shadow-[0_4px_14px_rgba(36,22,14,0.2)]"
                    />
                  )}
                  <span
                    className={`tabular-specs relative z-10 text-xs font-extrabold ${
                      isActive ? 'text-[#F2C96B]' : 'text-[#3A6591]'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <span className="relative z-10 font-display text-xs font-bold sm:text-[13px]">
                    {stage.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Sân khấu 3 Nhóm Máy Bo Cong Mềm Mại (Soft Rounded Pedestals — Zero Drop-Shadow Lag) */}
        <div className="mt-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: MECHANICAL_EASE }}
              className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5"
            >
              {resolvedSlots.map((slot) => (
                <button
                  key={slot.categoryId}
                  type="button"
                  onClick={() =>
                    onJumpAndFilter({
                      type: 'category',
                      label: slot.shortName,
                      categoryId: slot.categoryId,
                    })
                  }
                  style={{
                    backgroundImage:
                      'linear-gradient(160deg, rgba(220, 234, 248, 0.55) 0%, rgba(255, 255, 255, 0.94) 62%)',
                  }}
                  className="group relative flex cursor-pointer flex-col items-center justify-between rounded-[28px] border border-[#CFE1F2] px-5 pt-6 pb-5 text-center shadow-[0_12px_28px_rgba(36,22,14,0.04)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-[#24160E]/25 hover:shadow-[0_16px_34px_rgba(36,22,14,0.09)]"
                >
                  {/* Ảnh máy tách nền cỡ lớn trên phông sáng tự nhiên */}
                  <div className="relative flex h-52 w-full items-center justify-center sm:h-60">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1 h-6 w-[58%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(36,22,14,0.14)_0%,rgba(36,22,14,0)_100%)] transition-transform duration-200 group-hover:scale-90"
                    />
                    <div className="flex h-full w-full items-center justify-center transition-transform duration-200 ease-out group-hover:-translate-y-2 group-hover:scale-[1.04]">
                      <ProductImage
                        src={slot.image}
                        alt={slot.shortName}
                        fallbackCategorySlug={slot.categoryId}
                        loading="eager"
                        width={500}
                        height={500}
                        className="max-h-full max-w-[88%] object-contain"
                      />
                    </div>
                  </div>

                  {/* Nhãn Tên Nhóm Máy + Viên Thuốc Vàng Bơ Pháp */}
                  <div className="mt-4 flex w-full items-center justify-between gap-2 pt-2">
                    <span className="font-display text-base font-extrabold text-[#24160E]">
                      {slot.shortName}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F2C96B] px-3.5 py-1.5 text-xs font-bold text-[#24160E] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition-colors group-hover:bg-[#24160E] group-hover:text-[#FBF9F3]">
                      <span className="tabular-specs">{slot.count} mẫu</span>
                      <ArrowDownRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 4. Nút cuộn xuống nhẹ nhàng */}
        <div className="mt-6 flex justify-center">
          <a
            href="#danh-muc"
            className="inline-flex items-center gap-2 rounded-full bg-[#DCEAF8]/80 px-4 py-2 text-xs font-bold text-[#1F4368] transition-colors hover:bg-[#DCEAF8] hover:text-[#24160E]"
          >
            <span>Xem toàn bộ {products.length} thiết bị bên dưới</span>
            <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
