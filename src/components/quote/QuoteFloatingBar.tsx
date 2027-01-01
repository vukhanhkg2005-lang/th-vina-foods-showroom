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
          <div className="pointer-events-auto mx-auto flex max-w-4xl items-center justify-between gap-3 rounded-3xl border border-[#3B261A] bg-[#24160E] px-4 py-3 text-[#FBF9F3] shadow-[0_18px_42px_rgba(36,22,14,0.3)] sm:rounded-full sm:px-5">
            {/* Left: Miniature Frameless Cutout Stack + Power Readout */}
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="hidden items-center -space-x-2 sm:flex">
                {items.slice(0, 4).map((item) => (
                  <div
                    key={item.key}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FBF9F3]/15 bg-[#382419] p-1.5"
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
                  <span className="tabular-specs flex h-10 w-10 items-center justify-center rounded-full border border-[#FBF9F3]/15 bg-[#462E20] text-xs font-bold text-[#FBF9F3]">
                    +{items.length - 4}
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-[#FBF9F3]">
                    Phiếu báo giá: {stats.totalUnits} thiết bị
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      stats.requires3Phase
                        ? 'bg-[#F2C96B]/25 text-[#F2C96B]'
                        : 'bg-[#DCEAF8] text-[#1F4368]'
                    }`}
                  >
                    <Zap aria-hidden="true" className="h-3 w-3" />
                    <span className="tabular-specs">
                      {stats.totalPowerKw} kW ·{' '}
                      {stats.requires3Phase ? 'Cần nguồn 380V' : 'Điện 220V OK'}
                    </span>
                  </span>
                </div>
                <p className="hidden truncate text-xs text-[#CBBBA8] sm:block">
                  Tự động tổng hợp mã SKU &amp; tải điện mặt bằng để gửi Zalo nhận giá chiết khấu
                </p>
              </div>
            </div>

            {/* Right: Open Quote Drawer Pill CTA */}
            <button
              type="button"
              onClick={onOpenDrawer}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#F2C96B] px-4 py-2.5 text-xs font-bold text-[#24160E] shadow-xs transition-colors hover:bg-[#E7B94E] active:scale-95 sm:px-5 sm:text-sm"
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
