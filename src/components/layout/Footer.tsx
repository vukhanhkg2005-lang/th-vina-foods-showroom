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
      className="scroll-mt-20 border-t border-white/10 bg-[#0D0E10] px-4 py-16 text-[#F4F0E8] sm:px-8"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BrandLogo theme="dark" taxCode={company.taxCode} />

            <div className="mt-4 font-display text-base font-bold text-white">
              {company.companyName}
            </div>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A7A298]">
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
  );
}
