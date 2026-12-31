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
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />

          <motion.aside
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            className="relative z-10 flex h-dvh max-h-dvh w-full max-w-2xl flex-col overflow-hidden bg-[#EFEAE1] text-[#141416] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#D4CDC0] bg-[#141416] px-5 py-4 text-[#F4F0E8] sm:px-7">
              <div>
                <h2
                  id="quote-drawer-title"
                  className="font-industrial text-2xl font-extrabold tracking-wide uppercase text-white"
                >
                  Danh sách yêu cầu báo giá ({stats.totalUnits} máy)
                </h2>
                <p className="text-xs text-[#A5A097]">
                  Tự động tính tổng tải điện mặt bằng &amp; tạo phiếu gửi {company.shortBrand}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng danh sách báo giá"
                className="flex h-9 w-9 items-center justify-center border border-white/16 bg-white/8 text-white transition-colors hover:bg-[#D95D24]"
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
                <div className="my-12 border border-[#D4CDC0] bg-[#E6E0D4] p-8 text-center">
                  <p className="font-display text-base font-bold text-[#141416]">
                    Danh sách báo giá đang trống
                  </p>
                  <p className="mt-1.5 text-xs text-[#5A564F]">
                    Bạn có thể chọn nạp 1 trong <strong>3 Combo Mở Tiệm</strong> hoặc bấm nút{' '}
                    <strong>&ldquo;+ Báo giá&rdquo;</strong> ở bất kỳ thiết bị nào trong danh sách 70 sản phẩm.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 bg-[#141416] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#D95D24]"
                  >
                    Quay lại chọn thiết bị
                  </button>
                </div>
              ) : (
                <>
                  {/* Electrical Infrastructure Diagnostic Box */}
                  <div
                    className={`border p-4 ${
                      stats.requires3Phase
                        ? 'border-amber-700/35 bg-amber-500/10'
                        : 'border-emerald-800/30 bg-emerald-600/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-display text-sm font-bold text-[#141416]">
                        {stats.requires3Phase || stats.highSinglePhaseLoad ? (
                          <AlertTriangle
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-[#C8511B]"
                          />
                        ) : (
                          <CheckCircle2
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-emerald-700"
                          />
                        )}
                        <span>Phân tích hạ tầng điện mặt bằng</span>
                      </div>
                      <span className="tabular-specs bg-[#141416] px-2.5 py-1 text-xs font-bold text-white">
                        Tổng tải: {stats.totalPowerKw} kW
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#2F2D29]">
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
                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                      {stats.pure220vCount > 0 && (
                        <span className="bg-white/75 px-2 py-0.5 text-[#141416]">
                          Điện 220V: {stats.pure220vCount} máy
                        </span>
                      )}
                      {stats.flexible220or380Count > 0 && (
                        <span className="bg-white/75 px-2 py-0.5 text-[#141416]">
                          Linh hoạt 220V/380V: {stats.flexible220or380Count} máy
                        </span>
                      )}
                      {stats.strict380vCount > 0 && (
                        <span className="bg-[#D95D24] px-2 py-0.5 text-white">
                          Bắt buộc 380V: {stats.strict380vCount} máy
                        </span>
                      )}
                      {stats.gasCount > 0 && (
                        <span className="bg-white/75 px-2 py-0.5 text-[#141416]">
                          Gas LPG + 220V: {stats.gasCount} máy
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Selected Machines List (Frameless Cutouts on Uniform Stone) */}
                  <div className="mt-5 flex items-center justify-between">
                    <h3 className="text-xs font-bold tracking-wider uppercase text-[#5A564F]">
                      Thiết bị đã chọn ({items.length} dòng máy)
                    </h3>

                    {!confirmClear ? (
                      <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        className="text-xs font-semibold text-[#8B3A2B] hover:underline"
                      >
                        Làm trống danh sách
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[#5A564F]">Xóa tất cả?</span>
                        <button
                          type="button"
                          onClick={() => {
                            onClearAll();
                            setConfirmClear(false);
                          }}
                          className="bg-rose-700 px-2 py-0.5 font-semibold text-white"
                        >
                          Đồng ý
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClear(false)}
                          className="px-1.5 py-0.5 font-medium text-[#5A564F]"
                        >
                          Hủy
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mt-2 divide-y divide-[#D4CDC0] border-y border-[#D4CDC0]">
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
                              className="machine-drop-light max-h-full max-w-full object-contain"
                            />
                          </div>

                          {/* Info */}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="tabular-specs bg-[#141416] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                {item.sku}
                              </span>
                              <span className="inline-flex items-center gap-0.5 bg-[#E2DBD0] px-1.5 py-0.5 text-[10px] font-semibold text-[#3B3833]">
                                <Zap aria-hidden="true" className="h-2.5 w-2.5 text-[#D95D24]" />
                                <span className="tabular-specs">{item.voltage}</span>
                              </span>
                              <span className="tabular-specs text-[11px] font-medium text-[#5A564F]">
                                {item.powerKw} kW/máy
                              </span>
                            </div>

                            <div className="mt-1 truncate font-display text-sm font-bold text-[#141416]">
                              {item.name}
                            </div>

                            {item.variantLabel && (
                              <div className="text-xs font-medium text-[#B84814]">
                                Quy cách: {item.variantLabel}
                              </div>
                            )}

                            <div className="mt-0.5 text-xs font-semibold text-[#5A564F]">
                              {pInfo.text}
                            </div>
                          </div>

                          {/* Quantity Stepper & Delete */}
                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <div className="inline-flex items-center border border-[#C6BEB0] bg-[#F7F4ED]">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                                aria-label="Giảm số lượng"
                                className="flex h-7 w-7 items-center justify-center text-[#141416] hover:bg-[#E5DFD3]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="tabular-specs min-w-[28px] text-center text-xs font-bold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                                aria-label="Tăng số lượng"
                                className="flex h-7 w-7 items-center justify-center text-[#141416] hover:bg-[#E5DFD3]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Xóa ${item.name} khỏi báo giá`}
                              className="inline-flex items-center gap-1 text-[11px] text-[#7A746B] hover:text-rose-700"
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
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 bg-[#E5DFD3] px-4 py-3 text-sm">
                    <span className="font-semibold text-[#3E3B36]">
                      Dự toán báo giá:
                    </span>
                    <span className="font-display font-extrabold text-[#B84814]">
                      {stats.knownSubtotalVnd > 0 ? (
                        <>
                          <span className="tabular-specs">
                            {new Intl.NumberFormat('vi-VN').format(
                              Math.round(stats.knownSubtotalVnd),
                            )}{' '}
                            ₫
                          </span>
                          {stats.unpricedUnitsCount > 0 && (
                            <span className="ml-1 text-xs font-semibold text-[#5A564F]">
                              (+ {stats.unpricedUnitsCount} máy báo giá riêng)
                            </span>
                          )}
                        </>
                      ) : (
                        `Nhận báo giá chiết khấu trọn bộ (${stats.totalUnits} máy)`
                      )}
                    </span>
                  </div>

                  {/* Optional Customer Info for Professional Quote Slip */}
                  <div className="mt-6">
                    <h3 className="text-xs font-bold tracking-wider uppercase text-[#5A564F]">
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
                        className="border border-[#C6BEB0] bg-[#F7F4ED] px-3 py-2 text-xs text-[#141416] placeholder:text-[#888278]"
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
                        className="border border-[#C6BEB0] bg-[#F7F4ED] px-3 py-2 text-xs text-[#141416] placeholder:text-[#888278]"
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
                        className="border border-[#C6BEB0] bg-[#F7F4ED] px-3 py-2 text-xs text-[#141416] placeholder:text-[#888278] sm:col-span-2"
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
                        className="border border-[#C6BEB0] bg-[#F7F4ED] px-3 py-2 text-xs text-[#141416] placeholder:text-[#888278] sm:col-span-2"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Sticky Export & 1-Tap Contact Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#D4CDC0] bg-[#E5DFD3] px-5 py-4 sm:px-7">
                {copiedNotice && (
                  <p
                    aria-live="polite"
                    className="mb-2.5 bg-[#141416] px-3 py-2 text-xs font-medium text-emerald-300"
                  >
                    ✓ Đã tự động chép danh sách {stats.totalUnits} máy — bạn chỉ cần bấm Dán (Ctrl+V) vào khung chat Zalo!
                  </p>
                )}

                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => void handleSendZalo()}
                    className="inline-flex flex-1 items-center justify-center gap-2 border-b-[3px] border-b-[#8C330C] bg-[#D95D24] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C04D18] active:translate-y-[1px]"
                  >
                    <MessageCircle aria-hidden="true" className="h-4 w-4" />
                    <span>Gửi trọn bộ qua Zalo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openPrintableQuoteSheet(items, stats, customerMeta, company)
                    }
                    className="inline-flex items-center justify-center gap-1.5 border border-[#141416] bg-[#141416] px-3.5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#2B2E36]"
                    title="Mở bản in A4 hoặc Lưu thành file PDF"
                  >
                    <Printer aria-hidden="true" className="h-3.5 w-3.5 text-[#F49365]" />
                    <span>Xuất PDF / In</span>
                  </button>

                  <a
                    href={buildQuoteMailtoUrl(items, stats, customerMeta, company)}
                    className="inline-flex items-center justify-center gap-1.5 border border-[#BDB5A6] bg-[#F7F4ED] px-3.5 py-3 text-xs font-semibold text-[#141416] transition-colors hover:border-[#141416]"
                  >
                    <Mail aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Email</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => void copyQuoteSlip()}
                    className="inline-flex items-center justify-center gap-1.5 border border-[#BDB5A6] bg-[#F7F4ED] px-3.5 py-3 text-xs font-semibold text-[#141416] transition-colors hover:border-[#141416]"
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
