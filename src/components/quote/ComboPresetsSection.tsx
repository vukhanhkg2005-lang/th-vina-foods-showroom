import { useMemo, useState } from 'react';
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
    badge: 'Combo 01 · Tiệm nhỏ & Cafe',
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
    badge: 'Combo 02 · Năng suất cao',
    title: 'Dây Chuyền Lò Bánh Mì Vỏ Giòn',
    subtitle:
      'Quy trình khép kín 4 công đoạn chuẩn xưởng bánh mì Việt Nam (80–120 ổ/mẻ): trộn bột Full Inox 10kg, chia tự động 36 phần, vê băng tải dài và nướng đối lưu 8 khay.',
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
    badge: 'Combo 03 · Chế biến & Hấp',
    title: 'Xưởng Bánh Bao & Thực Phẩm Hấp',
    subtitle:
      'Tự động hóa từ khâu nhào bột xoắn ốc 2 tốc độ, chia kết hợp vo tròn 30 viên, cán vỏ mịn ngàn lớp đến tủ hấp sống Inox 304 và tủ kính giữ nóng tại quầy.',
    voltageBadge: '220V / 380V Linh hoạt',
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
      className="scroll-mt-24 bg-[#F4EFE4] py-14 sm:py-18"
    >
      <div className="mx-auto max-w-[1340px] px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCEAF8] px-3 py-1 text-xs font-bold text-[#1F4368]">
              <Layers aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Gợi ý cấu hình đồng bộ 1 chạm</span>
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-[#24160E] sm:text-4xl">
              Combo thiết bị mở tiệm tiêu chuẩn
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#625246] sm:text-[13px]">
            Chạm để nạp trọn bộ dây chuyền gợi ý vào <strong>Phiếu yêu cầu báo giá</strong>, sau đó tự do thêm hoặc bớt từng máy.
          </p>
        </div>

        {/* 3 Soft Rounded Cards (Zero Hard Square Grid Lines) */}
        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {resolvedCombos.map((combo) => {
            const isLoaded = justLoadedId === combo.id;
            return (
              <article
                key={combo.id}
                className="flex flex-col justify-between rounded-[28px] border border-[#E6DEC8] bg-[#FBF9F3] p-6 shadow-[0_10px_28px_rgba(36,22,14,0.04)] transition-shadow duration-200 hover:shadow-[0_16px_36px_rgba(36,22,14,0.08)] sm:p-7"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#24160E] px-3 py-1 text-[11px] font-bold text-[#F7DF9C]">
                      {combo.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCEAF8] px-3 py-1 text-[11px] font-bold text-[#1F4368]">
                      <Zap aria-hidden="true" className="h-3 w-3" />
                      <span>{combo.voltageBadge}</span>
                    </span>
                  </div>

                  <h3 className="mt-3.5 font-display text-xl font-extrabold text-[#24160E]">
                    {combo.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#625246]">
                    {combo.subtitle}
                  </p>

                  {/* Frameless Machine Lineup on Soft Sky/Cream Plinth */}
                  <div className="my-5 flex h-32 items-end justify-between gap-1.5 rounded-2xl bg-gradient-to-b from-[#EAF2FB]/70 to-white px-3 py-3">
                    {combo.resolvedMachines.map(({ product, sku }) => (
                      <div
                        key={product.id}
                        title={`${product.name} (${sku})`}
                        className="flex h-26 flex-1 flex-col items-center justify-end transition-transform duration-200 hover:-translate-y-1.5"
                      >
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          fallbackCategorySlug={product.categoryId}
                          width={160}
                          height={160}
                          className="max-h-20 max-w-full object-contain"
                        />
                        <span className="tabular-specs mt-1 max-w-full truncate text-[9px] font-semibold text-[#625246]">
                          {sku}
                        </span>
                      </div>
                    ))}
                  </div>

                  <ul className="space-y-1.5 text-xs text-[#38271D]">
                    {combo.resolvedMachines.map(({ product, sku }) => (
                      <li key={product.id} className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium">{product.name}</span>
                        <span className="tabular-specs shrink-0 rounded-full bg-[#EFE9DC] px-2 py-0.5 text-[10px] font-semibold text-[#625246]">
                          {sku}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Power Summary & Pill CTA */}
                <div className="mt-6 border-t border-[#EAE2D0] pt-4">
                  <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="text-[#625246]">
                      Quy mô: <strong className="text-[#24160E]">{combo.resolvedMachines.length} thiết bị</strong>
                    </span>
                    <span className="tabular-specs font-bold text-[#24160E]">
                      Tổng tải: ~{combo.totalKw} kW
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLoad(combo)}
                    className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold shadow-[0_6px_16px_rgba(242,201,107,0.38),inset_0_1px_0_rgba(255,255,255,0.65)] transition-[background-color,transform] duration-150 active:scale-[0.98] ${
                      isLoaded
                        ? 'bg-[#24160E] text-[#FBF9F3]'
                        : 'bg-[#F2C96B] text-[#24160E] hover:bg-[#E7B94E]'
                    }`}
                  >
                    {isLoaded ? (
                      <>
                        <Check aria-hidden="true" className="h-4 w-4 text-[#F2C96B]" />
                        <span>Đã nạp vào Danh sách báo giá</span>
                      </>
                    ) : (
                      <>
                        <Plus aria-hidden="true" className="h-4 w-4" />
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
