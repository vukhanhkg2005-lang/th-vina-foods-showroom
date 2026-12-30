import { useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Phone,
  Zap,
} from 'lucide-react';
import { ProductImage } from '@/components/common/ProductImage';
import type { Category, CompanyConfig, Product } from '@/types/catalog';
import {
  buildProductInquiryText,
  buildZaloUrl,
  formatProductPrice,
} from '@/utils/format';

interface CatalogOverviewPreviewProps {
  categories: Category[];
  products: Product[];
  company: CompanyConfig;
}

/**
 * Bố cục lưới bất đối xứng (Asymmetric 12-Col Bento Spans) lấy cảm hứng từ Sonu Studio & Devialet
 * để phá bỏ hoàn toàn kiểu lưới 4×3 thẻ trắng rập khuôn.
 */
const BENTO_COL_SPANS: Record<string, string> = {
  'lo-nuong-banh': 'lg:col-span-7',
  'may-danh-kem': 'lg:col-span-5',
  'tu-trung-bay-banh-kem': 'lg:col-span-7',
  'may-danh-trung': 'lg:col-span-5',
  'lo-xoay-cong-nghiep': 'lg:col-span-4',
  'may-tron-bot': 'lg:col-span-4',
  'tu-mat-bao-quan': 'lg:col-span-4',
  'may-chia-bot': 'lg:col-span-4',
  'may-ve-bot': 'lg:col-span-4',
  'may-can-bot': 'lg:col-span-4',
  'tu-hap-banh-bao': 'lg:col-span-6',
  'thiet-bi-phu-kien-che-bien': 'lg:col-span-6',
};

const SHOWROOM_SPOTLIGHT_IDS = [
  'lo-southstar-2-tang-4-khay-yxd-40c',
  'tu-trung-bay-banh-kem-4-tang-say-5-mat',
  'may-danh-kem-joly-7l-ql-7600',
  'tu-mat-bao-quan-2-canh-aroc',
  'may-tron-bot-30l-hs-30',
  'may-chia-bot-vo-tron-30-phan',
  'may-can-bot-de-ban-fdd-t450a-t520a',
  'lo-xoay-cong-nghiep-viet-nam',
  'tu-hap-banh-bao-chin-nhap-khau-5-khay',
  'may-cha-lang-banh-kem-xm36',
];

export function CatalogOverviewPreview({
  categories,
  products,
  company,
}: CatalogOverviewPreviewProps) {
  const railRef = useRef<HTMLDivElement | null>(null);

  const spotlightMachines = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    const list = SHOWROOM_SPOTLIGHT_IDS.map((id) => byId.get(id)).filter(
      (x): x is Product => Boolean(x),
    );
    return list.length >= 6 ? list : products.slice(0, 10);
  }, [products]);

  // Lấy thiết bị tiêu biểu (ảnh tách nền lớn, rõ nét nhất) đại diện cho từng danh mục thay vì ảnh ghép nhỏ
  const representativeByCategory = useMemo(() => {
    const map = new Map<string, { primary: Product | undefined; count: number; skus: string[] }>();
    for (const cat of categories) {
      const items = products.filter((p) => p.categoryId === cat.id);
      const primary = items.find((p) => p.featured) || items[0];
      map.set(cat.id, {
        primary,
        count: items.length,
        skus: items.slice(0, 4).map((i) => i.sku),
      });
    }
    return map;
  }, [categories, products]);

  const scrollRail = (dir: number) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 380, behavior: 'smooth' });
  };

  const handleQuickZalo = async (item: Product) => {
    try {
      await navigator.clipboard.writeText(buildProductInquiryText(item));
    } catch {
      // ignore
    }
    window.open(buildZaloUrl(company.zaloPhone), '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {/* SECTION A: CONTINUOUS SEAMLESS SHOWROOM FLOOR RAIL (100% Uniform Background, Oversized Cutouts) */}
      <section
        id="san-trung-bay"
        className="scroll-mt-20 border-b border-[#D4CDC0] bg-[#E6E0D4] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-industrial text-3xl font-extrabold tracking-wide uppercase text-[#141416] sm:text-5xl">
                Sàn trưng bày thiết bị tiêu biểu
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#5A564F]">
                Ảnh thực tế tách nền đồng nhất trên cùng một mặt sàn — phóng lớn từng chi tiết cơ khí Inox, bảng điều khiển và hệ thống khay.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                aria-label="Trượt sang trái"
                className="flex h-11 w-11 items-center justify-center border border-[#BDB5A6] bg-[#EFEAE1] text-[#141416] transition-colors hover:border-[#141416] active:translate-y-[1px]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                aria-label="Trượt sang phải"
                className="flex h-11 w-11 items-center justify-center border border-[#BDB5A6] bg-[#EFEAE1] text-[#141416] transition-colors hover:border-[#141416] active:translate-y-[1px]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Continuous Horizontal Floor Plinth — Zero Card Frames Around Machines! */}
        <div
          ref={railRef}
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-0 overflow-x-auto border-y border-[#CFC7B8]"
        >
          {spotlightMachines.map((item) => {
            const priceInfo = formatProductPrice(item.price, company.priceDefaultLabel);
            return (
              <motion.article
                key={item.id}
                whileHover="hovered"
                className="group relative flex w-[310px] shrink-0 snap-start flex-col justify-between border-r border-[#CFC7B8] bg-[#E6E0D4] px-6 py-7 transition-colors duration-300 hover:bg-[#DFD8CA] sm:w-[370px] sm:px-8"
              >
                {/* Top Meta Row */}
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-specs text-xs font-semibold text-[#B84814]">
                    {item.sku}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5A564F]">
                    <Zap aria-hidden="true" className="h-3 w-3 text-[#D95D24]" />
                    <span className="tabular-specs">{item.voltage}</span>
                  </span>
                </div>

                {/* FRAMELESS OVERSIZED PRODUCT SILHOUETTE ON UNIFORM FLOOR */}
                <div className="relative my-6 flex h-64 w-full items-center justify-center sm:h-72">
                  {/* Soft floor contact shadow ellipse directly on #E6E0D4 */}
                  <motion.div
                    aria-hidden="true"
                    variants={{
                      hovered: { scaleX: 0.86, opacity: 0.45 },
                    }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                    className="pointer-events-none absolute bottom-1 h-7 w-[64%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(20,20,22,0.26)_0%,rgba(20,20,22,0)_100%)]"
                  />

                  <motion.div
                    variants={{
                      hovered: { y: -10, scale: 1.055 },
                    }}
                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                    className="flex h-full w-full items-center justify-center"
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      fallbackCategorySlug={item.categoryId}
                      width={640}
                      height={640}
                      className="machine-drop-light max-h-full max-w-[94%] object-contain"
                    />
                  </motion.div>
                </div>

                {/* Bottom Spec & Instant Zalo Quote Trigger */}
                <div>
                  <h3 className="line-clamp-2 font-display text-base leading-snug font-bold text-[#141416]">
                    {item.name}
                  </h3>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-[#5A564F]">
                    <span>{item.capacityLabel}</span>
                    <span className="tabular-specs font-medium">{item.powerLabel}</span>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#CFC7B8] pt-3.5">
                    <span className="text-xs font-semibold text-[#B84814]">
                      {priceInfo.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleQuickZalo(item)}
                      className="inline-flex items-center gap-1 bg-[#141416] px-3 py-1.5 text-xs font-semibold text-[#F4F0E8] transition-colors hover:bg-[#D95D24]"
                    >
                      <span>Báo giá</span>
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* SECTION B: ASYMMETRIC 12-CATEGORY ARCHITECTURAL MATRIX (Sonu Studio × Devialet — Zero Inner Image Boxes!) */}
      <section id="danh-muc" className="scroll-mt-20 bg-[#EFEAE1] py-16 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#D4CDC0] pb-8 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-industrial text-4xl font-extrabold tracking-wide uppercase text-[#141416] sm:text-5xl">
                12 phân khu thiết bị chuyên dụng
              </h2>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#5A564F]">
                Toàn bộ {products.length} thiết bị được phân nhóm theo đúng quy trình vận hành thực tế của tiệm bánh &amp; bếp thực phẩm: từ nhào trộn, chia vê, cán ngàn lớp, nướng đối lưu đến trưng bày lạnh SECOP Đức.
              </p>
            </div>
            <div className="tabular-specs text-xs font-semibold text-[#5A564F]">
              CHÍNH SÁCH GIÁ:{' '}
              <span className="text-[#B84814]">{company.priceDefaultLabel.toUpperCase()}</span>
            </div>
          </div>

          {/* Seamless Architectural Hairline Grid — Every Cell Shares Uniform #EFEAE1 Surface */}
          <div className="grid grid-cols-1 border-r border-b border-[#D4CDC0] md:grid-cols-2 lg:grid-cols-12">
            {categories.map((cat, idx) => {
              const meta = representativeByCategory.get(cat.id);
              const heroImg = meta?.primary?.image || cat.image;
              const colSpan = BENTO_COL_SPANS[cat.id] || 'lg:col-span-4';
              const isWide = colSpan.includes('col-span-7') || colSpan.includes('col-span-6');

              return (
                <motion.article
                  key={cat.id}
                  whileHover="hovered"
                  className={`${colSpan} group relative flex flex-col justify-between border-t border-l border-[#D4CDC0] bg-[#EFEAE1] p-6 transition-colors duration-300 hover:bg-[#E7E1D5] sm:p-8`}
                >
                  {/* Category Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="tabular-specs text-[11px] font-semibold text-[#7E786E]">
                        NHÓM {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="mt-1 font-industrial text-2xl font-bold tracking-wide uppercase text-[#141416] sm:text-3xl">
                        {cat.shortName}
                      </h3>
                    </div>
                    <span className="tabular-specs shrink-0 border border-[#C6BEB0] px-2.5 py-1 text-xs font-semibold text-[#141416]">
                      {meta?.count ?? 0} mẫu
                    </span>
                  </div>

                  {/* FRAMELESS OVERSIZED MACHINE ON UNIFORM BACKGROUND (ZERO INNER BOX!) */}
                  <div
                    className={`relative my-6 flex w-full items-center justify-center ${
                      isWide ? 'h-60 sm:h-72' : 'h-56 sm:h-64'
                    }`}
                  >
                    <motion.div
                      aria-hidden="true"
                      variants={{ hovered: { scaleX: 0.85, opacity: 0.45 } }}
                      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                      className="pointer-events-none absolute bottom-1 h-7 w-[56%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(20,20,22,0.24)_0%,rgba(20,20,22,0)_100%)]"
                    />

                    <motion.div
                      variants={{ hovered: { y: -10, scale: 1.06 } }}
                      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                      className="flex h-full w-full items-center justify-center"
                    >
                      <ProductImage
                        src={heroImg}
                        alt={cat.name}
                        fallbackCategorySlug={cat.id}
                        width={720}
                        height={720}
                        className="machine-drop-light max-h-full max-w-[92%] object-contain"
                      />
                    </motion.div>
                  </div>

                  {/* Description & Representative SKU Chips */}
                  <div>
                    <p className="text-xs leading-relaxed text-[#5A564F] sm:text-[13px]">
                      {cat.tagline}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DAD3C6] pt-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {meta?.skus.map((sku) => (
                          <span
                            key={sku}
                            className="tabular-specs bg-[#E2DBD0] px-2 py-0.5 text-[11px] font-medium text-[#3B3833]"
                          >
                            {sku}
                          </span>
                        ))}
                      </div>
                      <span className="text-[11px] font-semibold text-[#B84814]">
                        {cat.accentBadge}
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ARCHITECTURAL DARK FORGE FOOTER (2-Region Legal Presence) */}
      <footer
        id="lien-he"
        className="scroll-mt-20 border-t border-white/10 bg-[#0D0E10] px-4 py-16 text-[#F4F0E8] sm:px-8"
      >
        <div className="mx-auto max-w-[1400px]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="font-industrial text-2xl font-extrabold tracking-wide uppercase text-white sm:text-3xl">
                {company.companyName}
              </div>
              <div className="mt-1.5 text-xs text-[#9E9990]">
                {company.internationalName} · MST:{' '}
                <span className="tabular-specs font-semibold text-[#F4F0E8]">
                  {company.taxCode}
                </span>
              </div>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A7A298]">
                {company.tagline}. Tư vấn đồng bộ tải điện mặt bằng 220V/380V, lắp đặt vận hành tận nơi và xuất hóa đơn GTGT đầy đủ.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${company.hotline}`}
                  className="inline-flex items-center gap-2 border-b-[3px] border-b-[#8C330C] bg-[#D95D24] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#C04D18]"
                >
                  <Phone aria-hidden="true" className="h-3.5 w-3.5" />
                  <span className="tabular-specs">Hotline {company.hotlineDisplay}</span>
                </a>
                <a
                  href={buildZaloUrl(company.zaloPhone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-white/18 bg-white/[0.05] px-5 py-3 text-xs font-semibold text-[#F4F0E8] transition-colors hover:border-white/35 hover:bg-white/[0.1]"
                >
                  <MessageCircle aria-hidden="true" className="h-3.5 w-3.5 text-[#F49365]" />
                  <span>Nhắn Zalo nhận báo giá sỉ &amp; lẻ</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-px border border-white/12 bg-white/12 sm:grid-cols-2 lg:col-span-7">
              {company.offices.map((office) => (
                <div
                  key={office.id}
                  className="flex flex-col justify-between bg-[#131519] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="border border-[#D95D24]/50 bg-[#D95D24]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#F49365]">
                        {office.region}
                      </span>
                      <span className="tabular-specs text-[11px] text-[#8E8980]">
                        MST {office.taxCode}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-white">
                      {office.title}
                    </h3>
                    <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-[#A9A49A]">
                      <MapPin
                        aria-hidden="true"
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D95D24]"
                      />
                      <span>{office.address}</span>
                    </p>
                  </div>

                  <div className="mt-6 border-t border-white/8 pt-3 text-[11px] text-[#7F7A71]">
                    Giờ làm việc: {company.workingHours}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
