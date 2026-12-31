import { AnimatePresence, motion } from 'motion/react';
import { ClipboardList, Zap } from 'lucide-react';
import { ProductImage } from '@/components/common/ProductImage';
import type { QuoteSummaryStats } from '@/hooks/useQuoteTray';
import type { ResolvedQuoteItem } from '@/types/catalog';

interface QuoteFloatingBarProps {
  items: ResolvedQuoteItem[];
  stats: QuoteSummaryStats;
  hidden?: boolean;
  onOpenDrawer: () => void;
}

export function QuoteFloatingBar({
  items,
  stats,
  hidden = false,
  onOpenDrawer,
}: QuoteFloatingBarProps) {
  const show = items.length > 0 && !hidden;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          className="pointer-events-none fixed inset-x-0 bottom-3 z-40 px-3 sm:bottom-5 sm:px-6"
        >
          <div className="pointer-events-auto mx-auto flex max-w-4xl items-center justify-between gap-3 border border-white/16 bg-[#141519]/95 px-4 py-3 text-[#F4F0E8] shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-6">
            {/* Left: Miniature Frameless Cutout Stack + Power Readout */}
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="hidden items-center -space-x-2 sm:flex">
                {items.slice(0, 4).map((item) => (
                  <div
                    key={item.key}
                    className="flex h-10 w-10 items-center justify-center border border-white/15 bg-[#22242B] p-1"
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      fallbackCategorySlug={item.categoryId}
                      width={64}
                      height={64}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ))}
                {items.length > 4 && (
                  <span className="tabular-specs flex h-10 w-10 items-center justify-center border border-white/15 bg-[#2A2D35] text-xs font-bold text-white">
                    +{items.length - 4}
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-white">
                    Phiếu báo giá: {stats.totalUnits} thiết bị
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold ${
                      stats.requires3Phase
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    <Zap aria-hidden="true" className="h-3 w-3" />
                    <span className="tabular-specs">
                      {stats.totalPowerKw} kW ·{' '}
                      {stats.requires3Phase ? 'Cần nguồn 380V' : 'Điện 220V OK'}
                    </span>
                  </span>
                </div>
                <p className="hidden truncate text-xs text-[#A5A097] sm:block">
                  Tự động tổng hợp mã SKU &amp; tải điện mặt bằng để gửi Zalo nhận giá chiết khấu
                </p>
              </div>
            </div>

            {/* Right: Open Quote Drawer CTA */}
            <button
              type="button"
              onClick={onOpenDrawer}
              className="inline-flex shrink-0 items-center gap-2 border-b-[3px] border-b-[#8C330C] bg-[#D95D24] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#C04D18] active:translate-y-[1px] sm:px-5 sm:text-sm"
            >
              <ClipboardList aria-hidden="true" className="h-4 w-4" />
              <span>Xem &amp; Gửi Báo Giá</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
