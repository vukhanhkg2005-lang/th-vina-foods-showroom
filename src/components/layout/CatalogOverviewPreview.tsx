import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { ProductImage } from '@/components/common/ProductImage';
import type { Category, CompanyConfig, Product } from '@/types/catalog';
import { buildZaloUrl } from '@/utils/format';

interface CatalogOverviewPreviewProps {
  categories: Category[];
  products: Product[];
  company: CompanyConfig;
}

/**
 * Khung tổng quan 12 Danh mục & Chân trang pháp lý 2 miền Nam - Bắc cho Bước 2
 * (Ở Bước 3, phần lưới danh mục này sẽ được nâng cấp thành Bento Showroom đầy đủ bộ lọc 220V/380V,
 * Bảng tra cứu nhanh & Slide-Over Spec Drawer).
 */
export function CatalogOverviewPreview({
  categories,
  products,
  company,
}: CatalogOverviewPreviewProps) {
  const countByCategory = (catId: string) =>
    products.filter((p) => p.categoryId === catId).length;

  return (
    <>
      <section id="danh-muc" className="scroll-mt-24 px-3 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#171719] sm:text-3xl">
                Hệ sinh thái 12 nhóm thiết bị làm bánh &amp; chế biến thực phẩm
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#57544E]">
                Dữ liệu gốc gồm {products.length} mẫu máy đã sẵn sàng và tự động đồng bộ hai chiều với Google Sheets.
              </p>
            </div>
            <div className="tabular-specs text-xs font-medium text-[#57544E]">
              Giá mặc định: <span className="font-semibold text-[#D95D24]">{company.priceDefaultLabel}</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((cat) => {
              const count = countByCategory(cat.id);
              return (
                <article
                  key={cat.id}
                  className="group flex flex-col justify-between rounded-2xl border border-[#DDD6C8] bg-white p-4 transition-colors hover:border-[#B9B09F]"
                >
                  <div>
                    <div className="flex h-40 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-[#DCE1E4] via-[#EDF0F2] to-[#E3E7EA] p-3">
                      <ProductImage
                        src={cat.image}
                        alt={cat.name}
                        fallbackCategorySlug={cat.id}
                        className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-[#171719]">
                        {cat.shortName}
                      </h3>
                      <span className="tabular-specs shrink-0 rounded-full bg-[#F6F2EA] px-2.5 py-0.5 text-xs font-semibold text-[#57544E]">
                        {count} mẫu
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#57544E]">
                      {cat.tagline}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-[#EEE9DF] pt-3 text-[11px] font-medium text-[#57544E]">
                    {cat.accentBadge}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <footer id="lien-he" className="scroll-mt-24 border-t border-[#DDD6C8] bg-[#EAE4D9]/65 px-3 py-12 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="font-display text-lg font-extrabold text-[#171719]">
                {company.companyName}
              </div>
              <div className="mt-1 text-xs font-medium text-[#57544E]">
                {company.internationalName} · Mã số thuế:{' '}
                <span className="tabular-specs font-semibold text-[#171719]">
                  {company.taxCode}
                </span>
              </div>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#57544E]">
                {company.tagline}. Tư vấn chọn cấu hình theo mặt bằng điện 220V/380V, bảo hành kỹ thuật tận nơi và cung cấp hóa đơn chứng từ đầy đủ.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${company.hotline}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#141416] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2B30]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#D95D24]" />
                  <span className="tabular-specs">Gọi {company.hotlineDisplay}</span>
                </a>
                <a
                  href={buildZaloUrl(company.zaloPhone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D95D24] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#BF4D19]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Nhắn Zalo nhận bảng báo giá</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {company.offices.map((office) => (
                <div
                  key={office.id}
                  className="rounded-2xl border border-[#DDD6C8] bg-white p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#F6F2EA] px-2.5 py-0.5 text-xs font-semibold text-[#D95D24]">
                      {office.region}
                    </span>
                    <span className="tabular-specs text-[11px] text-[#57544E]">
                      MST {office.taxCode}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-sm font-bold text-[#171719]">
                    {office.title}
                  </h3>
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-[#57544E]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D95D24]" />
                    <span>{office.address}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
