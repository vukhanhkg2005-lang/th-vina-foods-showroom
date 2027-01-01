import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { ProductImage } from '@/components/common/ProductImage';
import type { QuoteSummaryStats } from '@/hooks/useQuoteTray';
import type {
  CompanyConfig,
  QuoteCustomerMeta,
  ResolvedQuoteItem,
} from '@/types/catalog';
import {
  buildBatchQuoteMessage,
  buildQuoteMailtoUrl,
  buildZaloUrl,
  formatProductPrice,
  openPrintableQuoteSheet,
} from '@/utils/format';

interface QuoteBuilderDrawerProps {
  open: boolean;
  items: ResolvedQuoteItem[];
  stats: QuoteSummaryStats;
  customerMeta: QuoteCustomerMeta;
  company: CompanyConfig;
  onClose: () => void;
  onChangeMeta: (next: QuoteCustomerMeta) => void;
  onUpdateQuantity: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onClearAll: () => void;
}

export function QuoteBuilderDrawer({
  open,
  items,
  stats,
  customerMeta,
  company,
  onClose,
  onChangeMeta,
  onUpdateQuantity,
  onRemoveItem,
  onClearAll,
}: QuoteBuilderDrawerProps) {
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmClear(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, open]);

  const copyQuoteSlip = async () => {
    const message = buildBatchQuoteMessage(items, stats, customerMeta, company);
    try {
      await navigator.clipboard.writeText(message);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 3200);
    } catch {
      // ignore
    }
  };

  const handleSendZalo = async () => {
    await copyQuoteSlip();
    window.open(buildZaloUrl(company.zaloPhone), '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-drawer-title"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#24160E]/45"
          />

          <motion.aside
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-dvh max-h-dvh w-full max-w-2xl flex-col overflow-hidden bg-[#FBF9F3] text-[#24160E] shadow-2xl sm:rounded-l-[32px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#3B261A] bg-[#24160E] px-5 py-4 text-[#FBF9F3] sm:px-7">
              <div>
                <h2
                  id="quote-drawer-title"
                  className="font-display text-lg font-extrabold text-[#FBF9F3] sm:text-xl"
                >
                  Danh sách yêu cầu báo giá ({stats.totalUnits} máy)
                </h2>
                <p className="text-xs text-[#CBBBA8]">
                  Tự động tính tổng tải điện mặt bằng &amp; tạo phiếu gửi {company.shortBrand}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng danh sách báo giá"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#382419] text-[#FBF9F3] transition-colors hover:bg-[#F2C96B] hover:text-[#24160E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7"
            >
              {items.length === 0 ? (
                <div className="my-12 rounded-3xl border border-[#E6DEC8] bg-[#F4EFE4] p-8 text-center">
                  <p className="font-display text-base font-bold text-[#24160E]">
                    Danh sách báo giá đang trống
                  </p>
                  <p className="mt-1.5 text-xs text-[#625246]">
                    Bạn có thể chọn nạp 1 trong <strong>3 Combo Mở Tiệm</strong> hoặc bấm nút{' '}
                    <strong>&ldquo;+ Báo giá&rdquo;</strong> ở bất kỳ thiết bị nào trong danh sách 70 sản phẩm.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 cursor-pointer rounded-full bg-[#F2C96B] px-5 py-2.5 text-xs font-bold text-[#24160E] hover:bg-[#E7B94E]"
                  >
                    Quay lại chọn thiết bị
                  </button>
                </div>
              ) : (
                <>
                  {/* Electrical Infrastructure Diagnostic Box */}
                  <div
                    className={`rounded-3xl border p-4 sm:p-5 ${
                      stats.requires3Phase || stats.highSinglePhaseLoad
                        ? 'border-[#E7C36A] bg-[#FBF2D8]'
                        : 'border-[#C5DCF2] bg-[#EBF3FC]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#24160E]">
                        {stats.requires3Phase || stats.highSinglePhaseLoad ? (
                          <AlertTriangle
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-[#9A5B13]"
                          />
                        ) : (
                          <CheckCircle2
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-[#1F4368]"
                          />
                        )}
                        <span>Phân tích hạ tầng điện mặt bằng</span>
                      </div>
                      <span className="tabular-specs rounded-full bg-[#24160E] px-3 py-1 text-xs font-bold text-[#FBF9F3]">
                        Tổng tải: {stats.totalPowerKw} kW
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#3B261A]">
                      {stats.requires3Phase ? (
                        <>
                          Danh sách có <strong>{stats.strict380vCount} máy bắt buộc dùng điện 3 pha (380V)</strong>
                          {stats.flexible220or380Count > 0
                            ? ` và ${stats.flexible220or380Count} máy đấu được cả 220V/380V`
                            : ''}
                          . Kỹ thuật viên TH VINA FOODS sẽ tư vấn sơ đồ tủ điện 3 pha phù hợp trước khi giao máy.
                        </>
                      ) : stats.highSinglePhaseLoad ? (
                        <>
                          Toàn bộ máy đều hỗ trợ <strong>điện 1 pha 220V</strong>, tuy nhiên tổng công suất đồng thời đạt{' '}
                          <strong>{stats.totalPowerKw} kW (&ge; 12 kW)</strong> — nên tách lộ Aptomat (CB) riêng hoặc ưu tiên kéo nguồn 3 pha để vận hành ổn định nhất.
                        </>
                      ) : (
                        <>
                          Toàn bộ <strong>{stats.totalUnits} thiết bị</strong> đều vận hành tốt trên{' '}
                          <strong>lưới điện gia đình 1 pha 220V</strong> (tổng tải chỉ {stats.totalPowerKw} kW), không cần xin cấp điện 3 pha.
                        </>
                      )}
                    </p>

                    {/* Voltage Breakdown Pills */}
                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
                      {stats.pure220vCount > 0 && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[#1F4368]">
                          Điện 220V: {stats.pure220vCount} máy
                        </span>
                      )}
                      {stats.flexible220or380Count > 0 && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[#24160E]">
                          Linh hoạt 220V/380V: {stats.flexible220or380Count} máy
                        </span>
                      )}
                      {stats.strict380vCount > 0 && (
                        <span className="rounded-full bg-[#24160E] px-2.5 py-0.5 text-[#F2C96B]">
                          Bắt buộc 380V: {stats.strict380vCount} máy
                        </span>
                      )}
                      {stats.gasCount > 0 && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[#24160E]">
                          Gas LPG + 220V: {stats.gasCount} máy
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Selected Machines List (Frameless Cutouts on Uniform Cream) */}
                  <div className="mt-5 flex items-center justify-between">
                    <h3 className="text-xs font-bold tracking-wider uppercase text-[#625246]">
                      Thiết bị đã chọn ({items.length} dòng máy)
                    </h3>

                    {!confirmClear ? (
                      <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        className="cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-50"
                      >
                        Làm trống danh sách
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[#625246]">Xóa tất cả?</span>
                        <button
                          type="button"
                          onClick={() => {
                            onClearAll();
                            setConfirmClear(false);
                          }}
                          className="cursor-pointer rounded-full bg-rose-700 px-3 py-0.5 font-bold text-white"
                        >
                          Đồng ý
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClear(false)}
                          className="cursor-pointer rounded-full px-2 py-0.5 font-semibold text-[#625246]"
                        >
                          Hủy
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mt-2 divide-y divide-[#EAE2D0] border-y border-[#E6DEC8]">
                    {items.map((item) => {
                      const pInfo = formatProductPrice(
                        item.price,
                        company.priceDefaultLabel,
                      );
                      return (
                        <div
                          key={item.key}
                          className="flex items-center gap-4 py-3.5"
                        >
                          {/* Frameless Cutout */}
                          <div className="flex h-20 w-20 shrink-0 items-center justify-center">
                            <ProductImage
                              src={item.image}
                              alt={item.name}
                              fallbackCategorySlug={item.categoryId}
                              width={140}
                              height={140}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>

                          {/* Info */}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="tabular-specs rounded-full bg-[#24160E] px-2 py-0.5 text-[10px] font-bold text-[#FBF9F3]">
                                {item.sku}
                              </span>
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#DCEAF8] px-2 py-0.5 text-[10px] font-bold text-[#1F4368]">
                                <Zap aria-hidden="true" className="h-2.5 w-2.5" />
                                <span className="tabular-specs">{item.voltage}</span>
                              </span>
                              <span className="tabular-specs text-[11px] font-semibold text-[#625246]">
                                {item.powerKw} kW/máy
                              </span>
                            </div>

                            <div className="mt-1 truncate font-display text-sm font-extrabold text-[#24160E]">
                              {item.name}
                            </div>

                            {item.variantLabel && (
                              <div className="text-xs font-semibold text-[#1F4368]">
                                Quy cách: {item.variantLabel}
                              </div>
                            )}

                            <div className="mt-0.5 text-xs font-semibold text-[#625246]">
                              {pInfo.text}
                            </div>
                          </div>

                          {/* Rounded Quantity Stepper & Delete */}
                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <div className="inline-flex items-center rounded-full border border-[#E6DEC8] bg-white p-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                                aria-label="Giảm số lượng"
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#24160E] hover:bg-[#F4EFE4]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="tabular-specs min-w-[26px] text-center text-xs font-extrabold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                                aria-label="Tăng số lượng"
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#24160E] hover:bg-[#F4EFE4]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Xóa ${item.name} khỏi báo giá`}
                              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#7D6B5D] hover:text-rose-700"
                            >
                              <Trash2 aria-hidden="true" className="h-3 w-3" />
                              <span>Xóa</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Subtotal / Quote Summary */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F4EFE4] px-4 py-3 text-sm">
                    <span className="font-bold text-[#3B261A]">
                      Dự toán báo giá:
                    </span>
                    <span className="font-display font-extrabold text-[#24160E]">
                      {stats.knownSubtotalVnd > 0 ? (
                        <>
                          <span className="tabular-specs">
                            {new Intl.NumberFormat('vi-VN').format(
                              Math.round(stats.knownSubtotalVnd),
                            )}{' '}
                            ₫
                          </span>
                          {stats.unpricedUnitsCount > 0 && (
                            <span className="ml-1 text-xs font-semibold text-[#625246]">
                              (+ {stats.unpricedUnitsCount} máy báo giá riêng)
                            </span>
                          )}
                        </>
                      ) : (
                        `Nhận báo giá chiết khấu trọn bộ (${stats.totalUnits} máy)`
                      )}
                    </span>
                  </div>

                  {/* Optional Customer Info */}
                  <div className="mt-6">
                    <h3 className="text-xs font-bold tracking-wider uppercase text-[#625246]">
                      Thông tin ghi trên phiếu báo giá (Tùy chọn)
                    </h3>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        name="customerName"
                        aria-label="Tên khách hàng hoặc tên tiệm bánh"
                        placeholder="Tên bạn / Tên tiệm bánh…"
                        value={customerMeta.customerName}
                        onChange={(e) =>
                          onChangeMeta({ ...customerMeta, customerName: e.target.value })
                        }
                        className="rounded-2xl border border-[#E6DEC8] bg-white px-3.5 py-2.5 text-xs text-[#24160E] placeholder:text-[#8E7D70] focus:border-[#24160E] focus:outline-none"
                      />
                      <input
                        type="tel"
                        name="customerPhone"
                        aria-label="Số điện thoại nhận báo giá"
                        placeholder="Số điện thoại / Zalo của bạn…"
                        value={customerMeta.customerPhone}
                        onChange={(e) =>
                          onChangeMeta({ ...customerMeta, customerPhone: e.target.value })
                        }
                        className="rounded-2xl border border-[#E6DEC8] bg-white px-3.5 py-2.5 text-xs text-[#24160E] placeholder:text-[#8E7D70] focus:border-[#24160E] focus:outline-none"
                      />
                      <input
                        type="text"
                        name="installLocation"
                        aria-label="Tỉnh thành lắp đặt"
                        placeholder="Tỉnh / Thành phố dự kiến lắp đặt…"
                        value={customerMeta.installLocation}
                        onChange={(e) =>
                          onChangeMeta({
                            ...customerMeta,
                            installLocation: e.target.value,
                          })
                        }
                        className="rounded-2xl border border-[#E6DEC8] bg-white px-3.5 py-2.5 text-xs text-[#24160E] placeholder:text-[#8E7D70] focus:border-[#24160E] focus:outline-none sm:col-span-2"
                      />
                      <input
                        type="text"
                        name="quoteNote"
                        aria-label="Ghi chú thêm về mặt bằng hoặc tiến độ"
                        placeholder="Ghi chú thêm (VD: cần xuất VAT, tư vấn mặt bằng điện 220V…)"
                        value={customerMeta.note}
                        onChange={(e) =>
                          onChangeMeta({ ...customerMeta, note: e.target.value })
                        }
                        className="rounded-2xl border border-[#E6DEC8] bg-white px-3.5 py-2.5 text-xs text-[#24160E] placeholder:text-[#8E7D70] focus:border-[#24160E] focus:outline-none sm:col-span-2"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Sticky Export & 1-Tap Contact Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#E6DEC8] bg-[#F4EFE4] px-5 py-4 sm:px-7">
                {copiedNotice && (
                  <p
                    aria-live="polite"
                    className="mb-2.5 rounded-2xl bg-[#24160E] px-3.5 py-2 text-xs font-semibold text-[#F2C96B]"
                  >
                    ✓ Đã tự động chép danh sách {stats.totalUnits} máy — bạn chỉ cần bấm Dán (Ctrl+V) vào khung chat Zalo!
                  </p>
                )}

                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => void handleSendZalo()}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#F2C96B] px-4 py-3 text-sm font-bold text-[#24160E] shadow-[0_6px_16px_rgba(242,201,107,0.38)] transition-colors hover:bg-[#E7B94E] active:scale-[0.99]"
                  >
                    <MessageCircle aria-hidden="true" className="h-4 w-4" />
                    <span>Gửi trọn bộ qua Zalo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openPrintableQuoteSheet(items, stats, customerMeta, company)
                    }
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#24160E] px-4 py-3 text-xs font-bold text-[#FBF9F3] transition-colors hover:bg-[#3B261A]"
                    title="Mở bản in A4 hoặc Lưu thành file PDF"
                  >
                    <Printer aria-hidden="true" className="h-3.5 w-3.5 text-[#F2C96B]" />
                    <span>Xuất PDF / In</span>
                  </button>

                  <a
                    href={buildQuoteMailtoUrl(items, stats, customerMeta, company)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DCEAF8] bg-white px-4 py-3 text-xs font-bold text-[#1F4368] transition-colors hover:bg-[#DCEAF8]"
                  >
                    <Mail aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Email</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => void copyQuoteSlip()}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#DCEAF8]/80 px-4 py-3 text-xs font-bold text-[#1F4368] transition-colors hover:bg-[#DCEAF8]"
                  >
                    {copiedNotice ? (
                      <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-700" />
                    ) : (
                      <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                    )}
                    <span>Chép phiếu</span>
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
