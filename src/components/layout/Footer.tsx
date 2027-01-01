import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import type { CompanyConfig } from '@/types/catalog';
import { buildZaloUrl } from '@/utils/format';

interface FooterProps {
  company: CompanyConfig;
}

export function Footer({ company }: FooterProps) {
  return (
    <footer
      id="lien-he"
      className="scroll-mt-20 bg-[#24160E] px-4 py-16 text-[#FBF9F3] sm:px-6"
    >
      <div className="mx-auto max-w-[1340px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BrandLogo theme="dark" taxCode={company.taxCode} />

            <div className="mt-4 font-display text-base font-bold text-[#FBF9F3]">
              {company.companyName}
            </div>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#CBBBA8]">
              {company.tagline}. Tư vấn đồng bộ tải điện mặt bằng 220V/380V, lắp đặt vận hành tận nơi và xuất hóa đơn GTGT đầy đủ.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={`tel:${company.hotline}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#F2C96B] px-5 py-3 text-xs font-bold text-[#24160E] shadow-xs transition-colors hover:bg-[#E7B94E]"
              >
                <Phone aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="tabular-specs">Hotline {company.hotlineDisplay}</span>
              </a>
              <a
                href={buildZaloUrl(company.zaloPhone)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#FBF9F3]/18 bg-[#362217] px-5 py-3 text-xs font-bold text-[#FBF9F3] transition-colors hover:border-[#DCEAF8] hover:bg-[#DCEAF8] hover:text-[#24160E]"
              >
                <MessageCircle aria-hidden="true" className="h-3.5 w-3.5 text-[#F2C96B]" />
                <span>Nhắn Zalo nhận báo giá sỉ &amp; lẻ</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {company.offices.map((office) => (
              <div
                key={office.id}
                className="flex flex-col justify-between rounded-3xl border border-[#FBF9F3]/10 bg-[#2F1E14] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#DCEAF8] px-3 py-0.5 text-[11px] font-bold text-[#1F4368]">
                      {office.region}
                    </span>
                    <span className="tabular-specs text-[11px] text-[#B8A692]">
                      MST {office.taxCode}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-[#FBF9F3]">
                    {office.title}
                  </h3>
                  <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-[#D4C5B3]">
                    <MapPin
                      aria-hidden="true"
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F2C96B]"
                    />
                    <span>{office.address}</span>
                  </p>
                </div>

                <div className="mt-6 border-t border-[#FBF9F3]/10 pt-3 text-[11px] text-[#A99681]">
                  Giờ làm việc: {company.workingHours}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
