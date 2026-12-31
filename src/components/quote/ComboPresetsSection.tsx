import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Layers, Plus, Zap } from 'lucide-react';
import { ProductImage } from '@/components/common/ProductImage';
import type { Product } from '@/types/catalog';

interface ComboPreset {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  voltageBadge: string;
  items: { productId: string; variantId?: string; quantity?: number }[];
}

const COMBO_PRESETS: ComboPreset[] = [
  {
    id: 'combo-banh-ngot-cafe-220v',
    badge: 'COMBO 01 · PHỔ BIẾN NHẤT',
    title: 'Tiệm Bánh Ngọt, Sinh Nhật & Cafe',
    subtitle:
      'Trọn bộ 5 thiết bị cốt lõi vận hành 100% trên điện gia đình 220V — làm cốt bông lan, đánh kem tươi, chà láng bánh sinh nhật và trưng bày kính sấy 5 mặt.',
    voltageBadge: '100% Điện 220V',
    items: [
      { productId: 'lo-southstar-1-tang-2-khay-yxd-20c', variantId: '220v', quantity: 1 },
      { productId: 'may-danh-kem-joly-7l-ql-7600', quantity: 1 },
      { productId: 'may-danh-trung-20l-b20g', quantity: 1 },
      { productId: 'tu-trung-bay-banh-kem-3-tang-say-5-mat', variantId: '1200mm', quantity: 1 },
      { productId: 'may-cha-lang-banh-kem-xm36', quantity: 1 },
    ],
  },
  {
    id: 'combo-lo-banh-mi-truyen-thong',
    badge: 'COMBO 02 · NĂNG SUẤT CAO',
    title: 'Dây Chuyền Lò Bánh Mì Vỏ Giòn',
    subtitle:
      'Quy trình khép kín 4 công đoạn chuẩn xưởng bánh mì Việt Nam (80–120 ổ/mẻ): trộn bột Full Inox 10kg, chia tự động 36 phần, vê băng tải dài và nướng đối lưu phun sương 8 khay.',
    voltageBadge: 'Điện 3 Pha 380V',
    items: [
      { productId: 'may-tron-bot-viet-nam-inox-m7i-m10i', variantId: 'm10i', quantity: 1 },
      { productId: 'may-chia-bot-dien-36-phan', quantity: 1 },
      { productId: 'may-ve-bot-mot-bang-tai', variantId: '400mm', quantity: 1 },
      { productId: 'lo-doi-luu-8-khay-southstar-nfc-8d', quantity: 1 },
    ],
  },
  {
    id: 'combo-bep-banh-bao-thuc-pham',
    badge: 'COMBO 03 · CHẾ BIẾN & HẤP',
    title: 'Xưởng Bánh Bao & Thực Phẩm Hấp',
    subtitle:
      'Tự động hóa từ khâu nhào bột xoắn ốc 2 tốc độ, chia kết hợp vo tròn 30 viên, cán vỏ mịn ngàn lớp đến tủ hấp sống Inox 304 và tủ kính giữ nóng tại quầy.',
    voltageBadge: '220V / 380V Linh Hoạt',
    items: [
      { productId: 'may-tron-bot-20l-hs-20', variantId: '220v', quantity: 1 },
      { productId: 'may-chia-bot-vo-tron-30-phan', quantity: 1 },
      { productId: 'may-can-bot-viet-nam-vn-c1', variantId: 'lu400', quantity: 1 },
      { productId: 'tu-hap-banh-bao-song-nhap-khau', variantId: '10k', quantity: 1 },
      { productId: 'tu-hap-banh-bao-chin-nhap-khau-5-khay', quantity: 1 },
    ],
  },
];

interface ComboPresetsSectionProps {
  products: Product[];
  onApplyCombo: (
    items: { productId: string; variantId?: string; quantity?: number }[],
  ) => void;
  onOpenQuoteDrawer: () => void;
}

export function ComboPresetsSection({
  products,
  onApplyCombo,
  onOpenQuoteDrawer,
}: ComboPresetsSectionProps) {
  const [justLoadedId, setJustLoadedId] = useState<string | null>(null);

  const productMap = useMemo(() => {
    const m = new Map<string, Product>();
    for (const p of products) m.set(p.id, p);
    return m;
  }, [products]);

  const resolvedCombos = useMemo(() => {
    return COMBO_PRESETS.map((combo) => {
      const resolvedMachines = combo.items
        .map((entry) => {
          const prod = productMap.get(entry.productId);
          if (!prod) return null;
          const variant = entry.variantId
            ? prod.variants?.find((v) => v.id === entry.variantId)
            : prod.variants?.[0];
          const powerKw = variant?.powerKw ?? prod.powerKw;
          return {
            product: prod,
            sku: variant?.sku || prod.sku,
            powerKw,
            quantity: entry.quantity ?? 1,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const totalKw =
        Math.round(
          resolvedMachines.reduce((acc, m) => acc + m.powerKw * m.quantity, 0) * 10,
        ) / 10;

      return {
        ...combo,
        resolvedMachines,
        totalKw,
      };
    });
  }, [productMap]);

  const handleLoad = (combo: (typeof resolvedCombos)[number]) => {
    onApplyCombo(combo.items);
    setJustLoadedId(combo.id);
    window.setTimeout(() => setJustLoadedId(null), 2400);
    onOpenQuoteDrawer();
  };

  return (
    <section
      id="combo-mo-tiem"
      aria-label="Gợi ý bộ thiết bị mở tiệm chuẩn"
      className="scroll-mt-20 border-b border-[#D4CDC0] bg-[#E6E0D4] py-14 sm:py-18"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-[#D95D24]">
              <Layers aria-hidden="true" className="h-3.5 w-3.5" />
              <span>GỢI Ý CẤU HÌNH ĐỒNG BỘ 1 CHẠM</span>
            </div>
            <h2 className="mt-1 font-industrial text-3xl font-extrabold tracking-wide uppercase text-[#141416] sm:text-5xl">
              Combo thiết bị mở tiệm tiêu chuẩn
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#5A564F] sm:text-[13px]">
            Bấm 1 chạm để nạp trọn bộ dây chuyền gợi ý vào <strong>Phiếu yêu cầu báo giá</strong>, sau đó bạn có thể tự do thêm/bớt từng máy theo nhu cầu thực tế.
          </p>
        </div>

        {/* 3 Architectural Hairline Columns — Seamless Uniform Plinth */}
        <div className="mt-8 grid grid-cols-1 border border-[#CFC7B8] lg:grid-cols-3 lg:divide-x lg:divide-[#CFC7B8]">
          {resolvedCombos.map((combo) => {
            const isLoaded = justLoadedId === combo.id;
            return (
              <article
                key={combo.id}
                className="flex flex-col justify-between border-b border-[#CFC7B8] bg-[#EAE4D8] p-6 transition-colors hover:bg-[#E2DBCD] last:border-b-0 lg:border-b-0 sm:p-7"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="tabular-specs text-[11px] font-bold text-[#B84814]">
                      {combo.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-[#DCD4C5] px-2.5 py-0.5 text-[11px] font-semibold text-[#141416]">
                      <Zap aria-hidden="true" className="h-3 w-3 text-[#D95D24]" />
                      <span>{combo.voltageBadge}</span>
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-industrial text-2xl font-extrabold uppercase text-[#141416] sm:text-3xl">
                    {combo.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5A564F]">
                    {combo.subtitle}
                  </p>

                  {/* Frameless Lineup of All Real Machines in This Combo */}
                  <div className="relative my-6 flex h-32 items-end justify-between gap-1.5 border-b border-[#D2CABB] pb-3">
                    {combo.resolvedMachines.map(({ product, sku }) => (
                      <motion.div
                        key={product.id}
                        whileHover={{ y: -6, scale: 1.08 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                        title={`${product.name} (${sku})`}
                        className="flex h-28 flex-1 flex-col items-center justify-end"
                      >
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          fallbackCategorySlug={product.categoryId}
                          width={180}
                          height={180}
                          className="machine-drop-light max-h-22 max-w-full object-contain"
                        />
                        <span className="tabular-specs mt-1.5 max-w-full truncate text-[9px] font-semibold text-[#5A564F]">
                          {sku}
                        </span>
                      </motion.div>
                    ))}
                  </div>

                  {/* Machine Checklist */}
                  <ul className="space-y-1.5 text-xs text-[#2B2925]">
                    {combo.resolvedMachines.map(({ product, sku }) => (
                      <li key={product.id} className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium">{product.name}</span>
                        <span className="tabular-specs shrink-0 text-[11px] font-semibold text-[#6E695F]">
                          {sku}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Power Summary & 1-Tap Load Action */}
                <div className="mt-6 border-t border-[#CFC7B8] pt-4">
                  <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="text-[#5A564F]">
                      Quy mô: <strong className="text-[#141416]">{combo.resolvedMachines.length} thiết bị</strong>
                    </span>
                    <span className="tabular-specs font-bold text-[#141416]">
                      Tổng tải: ~{combo.totalKw} kW
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLoad(combo)}
                    className="inline-flex w-full items-center justify-center gap-2 border-b-[3px] border-b-black bg-[#141416] px-4 py-3 text-xs font-semibold text-white transition-colors hover:border-b-[#8C330C] hover:bg-[#D95D24] active:translate-y-[1px]"
                  >
                    {isLoaded ? (
                      <>
                        <Check aria-hidden="true" className="h-4 w-4 text-emerald-400" />
                        <span>Đã nạp vào Danh sách báo giá</span>
                      </>
                    ) : (
                      <>
                        <Plus aria-hidden="true" className="h-4 w-4 text-[#F49365]" />
                        <span>Nạp bộ {combo.resolvedMachines.length} máy này vào Báo giá</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
